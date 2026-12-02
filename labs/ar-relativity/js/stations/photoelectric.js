/**
 * Station 1: Photoelectric Effect (Hertz & Millikan Apparatus)
 * Reference: ภาพที่ 1.6 - 1.8 | ตารางที่ 1.2 (หน้า 16-23)
 */
const peObjects = {
  photons: [],
  electrons: [],
  cathodeMesh: null,
  lightBeam: null
};

function buildStation1Photoelectric() {
  const group = new THREE.Group();
  stationGroups.photoelectric = group;

  // 1. Evacuated Quartz Tube
  const tubeGlassGeo = new THREE.CylinderGeometry(1.15, 1.15, 4.4, 32);
  const tubeGlassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.1,
    metalness: 0.2
  });
  const tubeGlass = new THREE.Mesh(tubeGlassGeo, tubeGlassMat);
  tubeGlass.rotation.z = Math.PI / 2;
  tubeGlass.position.set(0, 2.3, 0);
  group.add(tubeGlass);

  // Cathode Plate C (Emitter)
  const cathodeGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.08, 24);
  const cathodeMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.85,
    roughness: 0.3
  });
  const cathode = new THREE.Mesh(cathodeGeo, cathodeMat);
  cathode.rotation.z = Math.PI / 2;
  cathode.position.set(1.2, 2.3, 0);
  group.add(cathode);
  peObjects.cathodeMesh = cathode;

  // Anode Ring A (Collector)
  const anodeGeo = new THREE.TorusGeometry(0.7, 0.06, 16, 32);
  const anodeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 });
  const anode = new THREE.Mesh(anodeGeo, anodeMat);
  anode.rotation.y = Math.PI / 2;
  anode.position.set(-1.45, 2.3, 0);
  group.add(anode);

  // 2. Light Source Lamp Housing
  const lampHousingGeo = new THREE.CylinderGeometry(0.45, 0.65, 1.6, 24);
  const lampHousingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 });
  const lampHousing = new THREE.Mesh(lampHousingGeo, lampHousingMat);
  lampHousing.position.set(-2.4, 4.4, 1.8);
  lampHousing.lookAt(1.2, 2.3, 0);
  lampHousing.rotateX(Math.PI / 2);
  group.add(lampHousing);

  // Light Beam Cone
  const beamGeo = new THREE.ConeGeometry(0.95, 4.2, 24, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(-0.6, 3.35, 0.9);
  beam.lookAt(1.2, 2.3, 0);
  beam.rotateX(Math.PI / 2);
  group.add(beam);
  peObjects.lightBeam = beam;

  // Emitted Photoelectrons Pool
  const electronGeo = new THREE.SphereGeometry(0.05, 12, 12);
  const electronMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.8
  });
  for (let i = 0; i < 24; i++) {
    const eMesh = new THREE.Mesh(electronGeo, electronMat);
    eMesh.userData = {
      t: Math.random(),
      yOffset: (Math.random() - 0.5) * 0.9,
      zOffset: (Math.random() - 0.5) * 0.9,
      energyFactor: 0.3 + Math.random() * 0.7
    };
    group.add(eMesh);
    peObjects.electrons.push(eMesh);
  }

  // Incoming Photons Pool
  const photonGeo = new THREE.SphereGeometry(0.04, 8, 8);
  const photonMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
  for (let i = 0; i < 16; i++) {
    const pMesh = new THREE.Mesh(photonGeo, photonMat);
    pMesh.userData = { progress: i / 16 };
    group.add(pMesh);
    peObjects.photons.push(pMesh);
  }

  scene.add(group);
}

function updateStation1Photoelectric(t) {
  const { phi, wavelength, intensity, voltage } = appState.pe;
  const E_photon = HC_EV_NM / wavelength;
  const kMax = Math.max(0, E_photon - phi);

  // Animate incoming photons
  peObjects.photons.forEach((p, idx) => {
    p.visible = intensity > 0 && (idx / 16) <= (intensity / 100);
    const prog = (p.userData.progress + t * 1.2) % 1.0;
    p.position.set(-2.4 + prog * 3.6, 4.4 - prog * 2.1, 1.8 - prog * 1.8);
  });

  // Animate emitted photoelectrons
  peObjects.electrons.forEach((eMesh, idx) => {
    const activeCount = Math.floor((intensity / 100) * 24);
    if (E_photon <= phi || idx >= activeCount || kMax <= 0) {
      eMesh.visible = false;
      return;
    }
    eMesh.visible = true;
    const prog = (eMesh.userData.t + t * (0.6 + Math.sqrt(kMax) * 0.3)) % 1.0;
    if (voltage < 0 && Math.abs(voltage) >= kMax) {
      const bounce = Math.sin(prog * Math.PI);
      eMesh.position.set(1.2 - bounce * 1.2, 2.3 + eMesh.userData.yOffset, eMesh.userData.zOffset);
    } else {
      eMesh.position.set(1.2 - prog * 2.65, 2.3 + eMesh.userData.yOffset, eMesh.userData.zOffset);
    }
  });
}
