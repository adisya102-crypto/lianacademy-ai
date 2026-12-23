import * as maplibregl from 'maplibre-gl';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(workerUrl);
const status = document.getElementById('map-status');
const showStatus = (message: string) => {
  if (!status) return;
  status.textContent = message;
  status.style.display = 'block';
};
const hideStatus = () => { if (status) status.style.display = 'none'; };

showStatus('Menghubungkan ke server peta…');
const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/bright',
  center: [118, -2],
  zoom: 2,
  attributionControl: true,
  failIfMajorPerformanceCaveat: false,
  renderWorldCopies: true
});
map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'nautical' }), 'bottom-left');

let loaded = false;
map.on('load', () => {
  loaded = true;
  hideStatus();
  console.info('Lian Academy Tracking basemap loaded');
});
map.on('error', (event) => {
  const message = event.error?.message || 'Kesalahan tidak diketahui';
  console.warn('Map loading issue:', event.error);
  if (!loaded) showStatus('Peta gagal dimuat: ' + message);
});
window.setTimeout(() => {
  if (!loaded) showStatus('Server peta belum merespons. Periksa koneksi internet lalu buka ulang aplikasi.');
}, 12000);
