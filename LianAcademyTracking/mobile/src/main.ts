import maplibregl, { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

// Vite must bundle MapLibre's worker explicitly. Without this, some WebViews
// can show controls but leave the map canvas blank.
setWorkerUrl(workerUrl);

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/bright',
  center: [118, -2],
  zoom: 2,
  attributionControl: true,
  failIfMajorPerformanceCaveat: false
});

map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'nautical' }), 'bottom-left');

map.on('load', () => {
  console.info('Lian Academy Tracking basemap loaded');
});

map.on('error', (event) => {
  console.warn('Map loading issue:', event.error);
});
