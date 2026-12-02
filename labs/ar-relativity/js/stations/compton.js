/**
 * Station 2: Compton Scattering (Goniometer & Carbon Target)
 * Reference: ภาพที่ 1.9 - 1.10 | ตัวอย่างที่ 1.7 (หน้า 24-32)
 */
const comptonObjects = {
  detectorArm: null,
  photonBall: null,
  electronBall: null
};

function buildStation2Compton() {
  const group = new THREE.Group();
  stationGroups.compton = group;

  // Collimator X-ray Gun Tube
  const gunGeo = new THREE.CylinderGeometry(0.4, 0.4, 2.6, 24);
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.25 });
  const gun = new THREE.Mesh(gunGeo, gunMat);
  gun.rotation.z = Math.PI / 2;
  gun.position.set(-3.5, 1.5, 0);
  group.add(gun);

  // Carbon Target (Graphite Rod)
  const targetGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.8, 24);
  const targetMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85, metalness: 0.1 });
  const target = new THREE.Mesh(targetGeo, targetMat);
  target.position.set(0, 1.5, 0);
  group.add(target);

  // Circular Goniometer Protractor Scale
  const protractorGeo = new THREE.RingGeometry(1.4, 3.4, 48);
  const protractorMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide
  });
  const protractor = new THREE.Mesh(protractorGeo, protractorMat);
  protractor.rotation.x = Math.PI / 2;
  protractor.position.set(0, 0.05, 0);
  group.add(protractor);

  // Rotatable Detector Arm
  const armGroup = new THREE.Group();
  const armBarGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.2, 16);
  const armBarMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
  const armBar = new THREE.Mesh(armBarGeo, armBarMat);
  armBar.rotation.z = Math.PI / 2;
  armBar.position.set(1.6, 1.5, 0);
  armGroup.add(armBar);

  // Scintillation Detector Crystal Head
  const detGeo = new THREE.BoxGeometry(0.7, 0.7, 1.1);
  const detMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.5, roughness: 0.3 });
  const det = new THREE.Mesh(detGeo, detMat);
  det.position.set(3.2, 1.5, 0);
  armGroup.add(det);
  group.add(armGroup);
  comptonObjects.detectorArm = armGroup;

  // Incident/Scattered Photon & Recoil Electron Indicator Spheres
  const pSphere = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  pSphere.position.set(-3.5, 1.5, 0);
  group.add(pSphere);
  comptonObjects.photonBall = pSphere;

  const eSphere = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  eSphere.position.set(0, 1.5, 0);
  group.add(eSphere);
  comptonObjects.electronBall = eSphere;

  scene.add(group);
}

function updateStation2Compton(t) {
  const { theta } = appState.compton;
  const rad = (theta * Math.PI) / 180;
  const cycle = (t * 0.9) % 2.0;

  if (comptonObjects.photonBall && comptonObjects.electronBall) {
    if (cycle < 1.0) {
      comptonObjects.photonBall.position.set(-3.5 * (1 - cycle), 1.5, 0);
      comptonObjects.electronBall.position.set(0, 1.5, 0);
    } else {
      const out = cycle - 1.0;
      comptonObjects.photonBall.position.set(3.2 * out * Math.cos(rad), 1.5, 3.2 * out * Math.sin(rad));
      const phiRad = ((180 - theta) * 0.45 * Math.PI) / 180;
      comptonObjects.electronBall.position.set(2.4 * out * Math.cos(phiRad), 1.5, -2.4 * out * Math.sin(phiRad));
    }
  }
}
