/**
 * Station 3: Electron Diffraction & Double Slit (Davisson-Germer, G.P. Thomson & Double Slit)
 * Reference: ภาพที่ 2.2 - 2.9 | ตัวอย่างที่ 2.3 (หน้า 37-50)
 */
const diffObjects = {
  particles: []
};

function buildStation3Diffraction() {
  const group = new THREE.Group();
  stationGroups.diffraction = group;

  // Electron Gun
  const gunGeo = new THREE.CylinderGeometry(0.35, 0.45, 2.2, 24);
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
  const gun = new THREE.Mesh(gunGeo, gunMat);
  gun.rotation.z = Math.PI / 2;
  gun.position.set(-4.2, 1.8, 0);
  group.add(gun);

  // Target Holder (Nickel Crystal or Double Slit)
  const holderGeo = new THREE.BoxGeometry(0.25, 2.0, 1.6);
  const holderMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
  const holder = new THREE.Mesh(holderGeo, holderMat);
  holder.position.set(-0.5, 1.8, 0);
  group.add(holder);

  // Fluorescent Screen
  const screenGeo = new THREE.CylinderGeometry(1.7, 1.7, 0.1, 36);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x064e3b,
    emissive: 0x065f46,
    roughness: 0.35
  });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.rotation.z = Math.PI / 2;
  screen.position.set(3.4, 1.8, 0);
  group.add(screen);

  // Particles Stream Pool
  const pGeo = new THREE.SphereGeometry(0.04, 8, 8);
  const pMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  for (let i = 0; i < 40; i++) {
    const p = new THREE.Mesh(pGeo, pMat);
    p.userData = {
      t: i / 40,
      angleAround: Math.random() * Math.PI * 2,
      fringeOrder: (i % 5) - 2
    };
    group.add(p);
    diffObjects.particles.push(p);
  }

  scene.add(group);
}

function updateStation3Diffraction(t) {
  const { voltage } = appState.diff;
  const speed = 0.6 + Math.sqrt(voltage) * 0.04;

  diffObjects.particles.forEach((p) => {
    const prog = (p.userData.t + t * speed) % 1.0;
    if (prog < 0.45) {
      const f = prog / 0.45;
      p.position.set(-4.2 + f * 3.7, 1.8, 0);
    } else {
      const f = (prog - 0.45) / 0.55;
      const x = -0.5 + f * 3.9;
      const r = 0.55 * f * (1 + (Math.abs(p.userData.fringeOrder) % 2) * 0.5);
      p.position.set(x, 1.8 + Math.sin(p.userData.angleAround) * r, Math.cos(p.userData.angleAround) * r);
    }
  });
}
