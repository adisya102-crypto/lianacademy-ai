import * as maplibregl from 'maplibre-gl';
import { setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';

// Bundle MapLibre's worker locally so it can run inside Android WebView.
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
