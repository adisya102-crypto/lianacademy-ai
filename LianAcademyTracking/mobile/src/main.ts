import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

// Vite memindahkan worker MapLibre ke aset hasil build. Tetapkan URL-nya
// sebelum membuat instance peta agar Android WebView tidak mencari worker di lokasi yang salah.
maplibregl.setWorkerUrl(workerUrl);


const status = document.getElementById('map-status');
const showStatus = (message: string) => {
  if (!status) return;
  status.textContent = message;
  status.style.display = 'block';
};
const hideStatus = () => {
  if (status) status.style.display = 'none';
};

showStatus('Menghubungkan ke server peta…');

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/bright',
  center: [118, -2],
  zoom: 2,
  attributionControl: true,
  failIfMajorPerformanceCaveat: false,
  renderWorldCopies: true,
  trackResize: true
});

map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'nautical' }), 'bottom-left');

let styleLoaded = false;
let lastMapError = '';

map.on('load', () => {
  styleLoaded = true;
  showStatus('Gaya peta berhasil dimuat. Memuat gambar peta…');
  map.resize();
});

map.on('idle', () => {
  if (styleLoaded && !lastMapError) hideStatus();
});

map.on('error', (event) => {
  const message = event.error?.message || 'Kesalahan tidak diketahui';
  lastMapError = message;
  console.warn('MapLibre error:', event.error);
  const source = event.sourceId ? ' (sumber: ' + event.sourceId + ')' : '';
  showStatus('Peta mengalami kendala: ' + message + source + '. Periksa koneksi internet.');
});

// Android WebView can report its first layout before the view has its final size.
const resizeMap = () => {
  window.requestAnimationFrame(() => map.resize());
};
window.addEventListener('resize', resizeMap);
window.addEventListener('orientationchange', () => window.setTimeout(resizeMap, 250));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) window.setTimeout(resizeMap, 150);
});
window.setTimeout(resizeMap, 300);
window.setTimeout(() => {
  if (!styleLoaded) showStatus('Server peta belum merespons. Periksa koneksi internet lalu buka ulang aplikasi.');
  else if (lastMapError) showStatus('Peta gagal memuat sebagian data: ' + lastMapError);
}, 12000);
