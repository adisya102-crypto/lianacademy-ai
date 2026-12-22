/**
 * LianAcademy AI — Cloudflare Worker video API
 * Required Worker secrets: FAL_KEY, APP_ACCESS_CODE
 * Optional variable: ALLOWED_ORIGIN (your GitHub Pages origin)
 */
const MODEL = "meta/muse-video-2/image-to-video";
const IMAGE_MODEL = "fal-ai/flux/schnell";
const IMAGE_QUEUE = "https://queue.fal.run/fal-ai/flux/schnell";
const QUEUE_BASE = "https://queue.fal.run/meta/muse-video-2";

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = env.ALLOWED_ORIGIN || "";
  const ok = allowed ? origin === allowed : false;
  return {
    "Access-Control-Allow-Origin": ok ? origin : "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-App-Code",
    "Vary": "Origin",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
}
function reply(request, env, data, status=200) {
  return new Response(JSON.stringify(data), {status, headers:corsHeaders(request,env)});
}
function authorized(request, env) {
  const expected = env.APP_ACCESS_CODE || "";
  const supplied = request.headers.get("X-App-Code") || "";
  return Boolean(expected && supplied && supplied === expected && env.FAL_KEY);
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {status:204, headers:corsHeaders(request,env)});
    }
    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return reply(request,env,{ok:true, service:"LianAcademy AI media API", model:MODEL, image_model:IMAGE_MODEL});
    }
    if (!authorized(request,env)) {
      return reply(request,env,{error:"Akses belum dikonfigurasi. Periksa kode akses dan secret server."},401);
    }
    if (url.pathname === "/api/image" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return reply(request,env,{error:"Format permintaan tidak valid."},400); }
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      if (!prompt || prompt.length > 12000) return reply(request,env,{error:"Prompt gambar wajib diisi (maksimal 12.000 karakter)."},400);
      const upstream = await fetch(IMAGE_QUEUE, {
        method:"POST",
        headers:{"Authorization":"Key "+env.FAL_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({prompt,num_inference_steps:4,image_size:"portrait_16_9",num_images:1,output_format:"jpeg",enable_safety_checker:true})
      });
      const result = await upstream.json().catch(()=>({}));
      if (!upstream.ok) return reply(request,env,{error:result.detail || result.error || "Layanan gambar menolak permintaan.",upstream_status:upstream.status},502);
      return reply(request,env,{ok:true,request_id:result.request_id,status:"IN_QUEUE"});
    }
    if (url.pathname === "/api/image/status" && request.method === "GET") {
      const id = url.searchParams.get("id") || "";
      if (!/^[0-9a-f-]{20,60}$/i.test(id)) return reply(request,env,{error:"ID pekerjaan tidak valid."},400);
      const statusResponse = await fetch(IMAGE_QUEUE + "/requests/" + encodeURIComponent(id) + "/status", {
        headers:{"Authorization":"Key "+env.FAL_KEY}
      });
      const statusData = await statusResponse.json().catch(()=>({}));
      if (!statusResponse.ok) return reply(request,env,{error:statusData.detail || "Gagal memeriksa status gambar."},statusResponse.status);
      if (statusData.status !== "COMPLETED") return reply(request,env,{ok:true,status:statusData.status,queue_position:statusData.queue_position ?? null});
      if (statusData.error) return reply(request,env,{ok:false,status:"FAILED",error:statusData.error},200);
      const resultUrl = statusData.response_url || (IMAGE_QUEUE + "/requests/" + encodeURIComponent(id));
      const resultResponse = await fetch(resultUrl,{headers:{"Authorization":"Key "+env.FAL_KEY}});
      const resultData = await resultResponse.json().catch(()=>({}));
      if (!resultResponse.ok) return reply(request,env,{error:"Gambar selesai diproses, tetapi hasil gagal diambil."},502);
      const imageUrl = resultData.images?.[0]?.url;
      if (!imageUrl) return reply(request,env,{ok:false,status:"FAILED",error:"URL gambar tidak ditemukan pada respons model."},502);
      return reply(request,env,{ok:true,status:"COMPLETED",image_url:imageUrl});
    }
    if (url.pathname === "/api/video" && request.method === "POST") {
      let body;
      try { body = await request.json(); } catch { return reply(request,env,{error:"Format permintaan tidak valid."},400); }
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      const imageUrl = typeof body.image_url === "string" ? body.image_url.trim() : "";
      const duration = Number(body.duration || 5);
      if (!prompt || prompt.length > 12000) return reply(request,env,{error:"Prompt wajib diisi (maksimal 12.000 karakter)."},400);
      let parsed;
      try { parsed = new URL(imageUrl); } catch { return reply(request,env,{error:"URL gambar tidak valid."},400); }
      if (parsed.protocol !== "https:") return reply(request,env,{error:"Gambar harus memakai URL HTTPS publik."},400);
      if (!Number.isInteger(duration) || duration < 4 || duration > 30) return reply(request,env,{error:"Durasi video harus 4–30 detik."},400);
      const upstream = await fetch(QUEUE_BASE + "/image-to-video", {
        method:"POST",
        headers:{"Authorization":"Key "+env.FAL_KEY,"Content-Type":"application/json"},
        body:JSON.stringify({prompt,image_url:imageUrl,duration,resolution:"720p",aspect_ratio:"9:16"})
      });
      const result = await upstream.json().catch(()=>({}));
      if (!upstream.ok) return reply(request,env,{error:result.detail || result.error || "Layanan video menolak permintaan.", upstream_status:upstream.status},upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502);
      return reply(request,env,{ok:true,request_id:result.request_id,status:"IN_QUEUE"});
    }
    if (url.pathname === "/api/video/status" && request.method === "GET") {
      const id = url.searchParams.get("id") || "";
      if (!/^[0-9a-f-]{20,60}$/i.test(id)) return reply(request,env,{error:"ID pekerjaan tidak valid."},400);
      const statusResponse = await fetch(QUEUE_BASE + "/requests/" + encodeURIComponent(id) + "/status", {
        headers:{"Authorization":"Key "+env.FAL_KEY}
      });
      const statusData = await statusResponse.json().catch(()=>({}));
      if (!statusResponse.ok) return reply(request,env,{error:statusData.detail || "Gagal memeriksa status video."},statusResponse.status);
      if (statusData.status !== "COMPLETED") return reply(request,env,{ok:true,status:statusData.status,queue_position:statusData.queue_position ?? null});
      if (statusData.error) return reply(request,env,{ok:false,status:"FAILED",error:statusData.error},200);
      const resultUrl = statusData.response_url || (QUEUE_BASE + "/requests/" + encodeURIComponent(id));
      const resultResponse = await fetch(resultUrl,{headers:{"Authorization":"Key "+env.FAL_KEY}});
      const resultData = await resultResponse.json().catch(()=>({}));
      if (!resultResponse.ok) return reply(request,env,{error:"Video selesai diproses, tetapi hasil gagal diambil."},502);
      const videoUrl = resultData.video?.url || resultData.video_url || resultData.output?.video?.url;
      if (!videoUrl) return reply(request,env,{ok:false,status:"FAILED",error:"Hasil video tidak ditemukan pada respons model."},502);
      return reply(request,env,{ok:true,status:"COMPLETED",video_url:videoUrl});
    }
    return reply(request,env,{error:"Endpoint tidak ditemukan."},404);
  }
};
