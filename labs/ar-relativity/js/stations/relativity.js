/**
 * Station 5: Special Relativity Masterclass
 * Unified Architecture combining:
 * 1. Length Contraction & Light Clock Time Dilation (ภาพ 5.10 - 5.12)
 * 2. Michelson-Morley Interferometer (ภาพ 5.4 - 5.5)
 * 3. Relativistic Velocity Addition & Doppler Effect
 * 4. Relativistic Mass, Momentum & Energy (E = mc²)
 * Reference: บทที่ 5 (หน้า 141-175) — ดร.ชีวะ ทัศนา
 */
const relObjects = {
  // Mode 1: Contraction & Light Clock
  refObject: null,
  movingObject: null,
  clockPhoton: null,

  // Mode 2: Michelson-Morley
  tableGroup: null,
  pulse1: null,
  pulse2: null,

  // Mode 3: Velocity Addition & Doppler
  shuttleMesh: null,
  missileMesh: null,
  waveRings: [],

  // Mode 4: Mass & Energy Particle
  particleOrbiter: null,
  particleTrail: null,

  // Subgroup containers
  subGroups: {
    contraction: new THREE.Group(),
    michelson: new THREE.Group(),
    velocity: new THREE.Group(),
    massenergy: new THREE.Group()
  }
};

function buildStation5Relativity() {
  const masterGroup = new THREE.Group();
  stationGroups.relativity = masterGroup;

  // Add all 4 submode groups into Station 5
  Object.values(relObjects.subGroups).forEach(g => masterGroup.add(g));

  // --- SUBMODE 1: CONTRACTION & LIGHT CLOCK ---
  const g1 = relObjects.subGroups.contraction;
  const shipGeo = new THREE.CylinderGeometry(0.75, 1.3, 8.5, 24);
  shipGeo.rotateZ(-Math.PI / 2);

  // Rest Frame O' Ghost Reference Ship (L₀)
  const refMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 });
  const refShip = new THREE.Mesh(shipGeo, refMat);
  refShip.position.set(0, 3.8, -2.5);
  g1.add(refShip);
  refShip.add(new THREE.LineSegments(new THREE.EdgesGeometry(shipGeo), new THREE.LineBasicMaterial({ color: 0x00f0ff })));
  relObjects.refObject = refShip;

  // Moving Ship Observed from Frame O (Contracts along X)
  const movMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, metalness: 0.4, roughness: 0.3 });
  const movingShip = new THREE.Mesh(shipGeo.clone(), movMat);
  movingShip.position.set(0, 0.4, -2.5);
  g1.add(movingShip);
  relObjects.movingObject = movingShip;

  // 3D Light Clock Apparatus
  const mirrorGeo = new THREE.BoxGeometry(2.4, 0.2, 1.4);
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.1 });
  const mBot = new THREE.Mesh(mirrorGeo, mirrorMat); mBot.position.set(0, -1.8, 3.5);
  const mTop = new THREE.Mesh(mirrorGeo, mirrorMat); mTop.position.set(0, 2.2, 3.5);
  g1.add(mBot, mTop);

  const pSphere = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  pSphere.position.set(0, 0.2, 3.5);
  g1.add(pSphere);
  relObjects.clockPhoton = pSphere;

  // --- SUBMODE 2: MICHELSON-MORLEY INTERFEROMETER ---
  const g2 = relObjects.subGroups.michelson;
  const tableGroup = new THREE.Group();

  const baseGeo = new THREE.CylinderGeometry(3.6, 3.6, 0.5, 48);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.5;
  tableGroup.add(base);

  // Laser Source
  const laser = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.6), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
  laser.position.set(-2.8, 1.0, 0);
  tableGroup.add(laser);

  // Central Beam Splitter (45 deg)
  const splitter = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.8, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
  );
  splitter.rotation.y = Math.PI / 4;
  splitter.position.set(0, 1.0, 0);
  tableGroup.add(splitter);

  // Mirror 1 (+X) & Mirror 2 (-Z)
  const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.7), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95 }));
  m1.position.set(2.4, 1.0, 0);
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.1), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95 }));
  m2.position.set(0, 1.0, -2.4);
  tableGroup.add(m1, m2);

  // Detector (+Z)
  const det = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 16), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
  det.rotation.x = Math.PI / 2;
  det.position.set(0, 1.0, 2.6);
  tableGroup.add(det);

  // Photons along arm 1 and arm 2
  const pulse1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  const pulse2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  tableGroup.add(pulse1, pulse2);
  relObjects.pulse1 = pulse1;
  relObjects.pulse2 = pulse2;

  g2.add(tableGroup);
  relObjects.tableGroup = tableGroup;

  // --- SUBMODE 3: VELOCITY ADDITION & DOPPLER ---
  const g3 = relObjects.subGroups.velocity;
  const shuttleGeo = new THREE.ConeGeometry(0.9, 3.2, 16);
  shuttleGeo.rotateZ(-Math.PI / 2);
  const shuttle = new THREE.Mesh(shuttleGeo, new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5 }));
  shuttle.position.set(-4, 1.5, 0);
  g3.add(shuttle);
  relObjects.shuttleMesh = shuttle;

  const missileGeo = new THREE.ConeGeometry(0.4, 1.6, 12);
  missileGeo.rotateZ(-Math.PI / 2);
  const missile = new THREE.Mesh(missileGeo, new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x881122 }));
  missile.position.set(-1, -1.2, 0);
  g3.add(missile);
  relObjects.missileMesh = missile;

  // Doppler Expanding Wavefront Rings
  for (let i = 0; i < 6; i++) {
    const ringGeo = new THREE.RingGeometry(0.2, 0.32, 32);
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
    ring.position.set(0, 1.5, 0);
    g3.add(ring);
    relObjects.waveRings.push(ring);
  }

  // --- SUBMODE 4: MASS & ENERGY ---
  const g4 = relObjects.subGroups.massenergy;
  const partGeo = new THREE.SphereGeometry(0.55, 24, 24);
  const partMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, metalness: 0.3 });
  const partOrb = new THREE.Mesh(partGeo, partMat);
  partOrb.position.set(0, 1.8, 0);
  g4.add(partOrb);
  relObjects.particleOrbiter = partOrb;

  // Orbit Track Ring
  const trackGeo = new THREE.RingGeometry(3.9, 4.05, 64);
  trackGeo.rotateX(Math.PI / 2);
  const track = new THREE.Mesh(trackGeo, new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide }));
  track.position.set(0, 1.8, 0);
  g4.add(track);

  setRelativitySubmode('contraction');
  scene.add(masterGroup);
}

function setRelativitySubmode(submode) {
  appState.rel.submode = submode;
  Object.keys(relObjects.subGroups).forEach(k => {
    relObjects.subGroups[k].visible = (k === submode);
  });
}

function updateStation5Relativity(t) {
  const { submode, beta, etherHypothesis } = appState.rel;
  const gamma = 1 / Math.sqrt(Math.max(0.001, 1 - beta * beta));

  if (submode === 'contraction') {
    // Contract moving ship along X axis: L = L0 / gamma
    if (relObjects.movingObject) {
      const contractRatio = Math.sqrt(Math.max(0.01, 1 - beta * beta));
      relObjects.movingObject.scale.set(contractRatio, 1, 1);
    }
    // Light Clock photon bouncing up & down
    if (relObjects.clockPhoton) {
      const pY = -1.6 + Math.abs(Math.sin(t * 3.5)) * 3.6;
      relObjects.clockPhoton.position.y = pY;
    }
  } else if (submode === 'michelson') {
    if (relObjects.pulse1 && relObjects.pulse2) {
      const c1 = (t * 1.4) % 2.0;
      const c2 = (t * (etherHypothesis ? 1.15 : 1.4)) % 2.0;
      relObjects.pulse1.position.set(c1 < 1 ? c1 * 2.4 : (2 - c1) * 2.4, 1.0, 0);
      relObjects.pulse2.position.set(0, 1.0, c2 < 1 ? -c2 * 2.4 : -(2 - c2) * 2.4);
    }
  } else if (submode === 'velocity') {
    // Doppler Wave Rings Expanding
    relObjects.waveRings.forEach((ring, idx) => {
      const age = (t * 1.8 + idx * 0.4) % 2.5;
      const r = age * 2.8;
      ring.scale.set(r, r, 1);
      ring.material.opacity = Math.max(0, 0.8 - age / 2.5);
      ring.position.x = -4 + age * (beta * 1.5);
    });
  } else if (submode === 'massenergy') {
    // Relativistic Cyclotron Particle Acceleration Orbit
    if (relObjects.particleOrbiter) {
      const orbitSpeed = (0.5 + beta * 3.0);
      const ang = t * orbitSpeed;
      const rad = 4.0;
      relObjects.particleOrbiter.position.set(rad * Math.cos(ang), 1.8, rad * Math.sin(ang));
      const massScale = 0.6 + (gamma - 1) * 0.25;
      relObjects.particleOrbiter.scale.set(massScale, massScale, massScale);
    }
  }
}
