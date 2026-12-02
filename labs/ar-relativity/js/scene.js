/**
 * Three.js PBR Scene & Optical Bench Environment
 */
let scene, camera, renderer, orbitControls;
const stationGroups = {};

function initThreeJS() {
  const container = document.getElementById('three-canvas-container');
  if (!container) return;
  const w = container.clientWidth || 800;
  const h = container.clientHeight || 500;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050914);
  scene.fog = new THREE.FogExp2(0x050914, 0.018);

  camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  camera.position.set(0, 5.5, 13.5);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
  orbitControls.enableDamping = true;
  orbitControls.dampingFactor = 0.06;
  orbitControls.target.set(0, 1.2, 0);
  orbitControls.maxPolarAngle = Math.PI * 0.48;
  orbitControls.minDistance = 4;
  orbitControls.maxDistance = 30;

  // Laboratory Lighting System (Key Light, Fill Light, Dual Rim Lights)
  const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.65);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.2);
  keyLight.position.set(8, 15, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  scene.add(keyLight);

  const cyanRim = new THREE.PointLight(0x00f0ff, 1.0, 35);
  cyanRim.position.set(-8, 6, -6);
  scene.add(cyanRim);

  const amberRim = new THREE.PointLight(0xf59e0b, 0.6, 25);
  amberRim.position.set(8, 4, -5);
  scene.add(amberRim);

  createLabEnvironment();

  window.addEventListener('resize', onWindowResize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(onWindowResize).observe(container);
  }
}

function createLabEnvironment() {
  // Heavy Optical Table Surface (Dark Brushed Aluminum)
  const benchGeo = new THREE.BoxGeometry(16, 0.6, 10);
  const benchMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.25,
    metalness: 0.75
  });
  const bench = new THREE.Mesh(benchGeo, benchMat);
  bench.position.set(0, -0.3, 0);
  bench.receiveShadow = true;
  scene.add(bench);

  // Optical Breadboard Matrix Grid
  const grid = new THREE.GridHelper(15.5, 31, 0x00f0ff, 0x1e293b);
  grid.position.set(0, 0.005, 0);
  scene.add(grid);

  // Deep Sub-Floor Reference Grid
  const floorGrid = new THREE.GridHelper(60, 40, 0x0284c7, 0x0f172a);
  floorGrid.position.set(0, -3.5, 0);
  scene.add(floorGrid);
}

function setStationVisibility(stationKey) {
  Object.keys(stationGroups).forEach((k) => {
    if (stationGroups[k]) {
      stationGroups[k].visible = (k === stationKey);
    }
  });
}

function onWindowResize() {
  const container = document.getElementById('three-canvas-container');
  if (!container || !renderer || !camera) return;
  const w = container.clientWidth || 800;
  const h = container.clientHeight || 500;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  if (typeof drawOscilloscope === 'function') drawOscilloscope();
}
