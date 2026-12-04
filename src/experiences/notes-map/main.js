import OpenSeadragon from 'openseadragon';
import './notes-map.css';

// ?map=<key> picks one of the tiled maps in public/maps
const MAPS = {
  cse20: 'CSE 20 · Discrete Mathematics',
  cse101: 'CSE 101 · Design and Analysis of Algorithms',
};

const key = new URLSearchParams(window.location.search).get('map');
const titleEl = document.getElementById('title');

if (!MAPS[key]) {
  titleEl.textContent = 'map not found';
  document.getElementById('viewer').innerHTML =
    `<p class="missing">No concept map called "${String(key ?? '').replace(/[<>&"]/g, '')}".</p>`;
} else {
  titleEl.textContent = MAPS[key];
  document.title = `${MAPS[key]} · Rebecca Chen`;

  OpenSeadragon({
    id: 'viewer',
    tileSources: `/maps/${key}.dzi`,
    // The default control buttons need image files from the package; keyboard, wheel and pinch cover it
    showNavigationControl: false,
    showNavigator: true,
    navigatorPosition: 'BOTTOM_RIGHT',
    maxZoomPixelRatio: 2,
    visibilityRatio: 0.5,
    constrainDuringPan: true,
    // No glide or spring-back after a drag: the map stops where you let go
    animationTime: 0.2,
    springStiffness: 12,
    gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true, flickEnabled: false },
    gestureSettingsTouch: { flickEnabled: false },
    gestureSettingsPen: { flickEnabled: false },
  });
}
