import * as maplibregl from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

// Bundle worker locally so Android WebView does not need to load it from a CDN.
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

showStatus('Menghubungkan ke peta dunia…');

// DEMO BASEMAP ONLY. This is not an official nautical chart (ENC).
// OSM raster tiles are limited to zoom level 19; maxzoom prevents requests
// for unavailable z20 tiles and lets MapLibre overzoom the z19 tiles.
const rasterStyle: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'osm-raster': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors'
    }
  },
  layers: [
    {
      id: 'osm-raster-layer',
      type: 'raster',
      source: 'osm-raster',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

const map = new maplibregl.Map({
  container: 'map',
  style: rasterStyle,
  center: [118, -2],
  zoom: 2,
  minZoom: 1,
  maxZoom: 19,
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
  showStatus('Peta dasar berhasil dimuat. Memuat gambar peta…');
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
