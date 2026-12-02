/**
 * Station 4: 3D Quantum Box & Barrier Tunneling
 * Reference: ภาพที่ 3.1 - 3.4 & 4.6 - 4.7 | ตารางที่ 4.1 - 4.2 (หน้า 86-127)
 */
const qwObjects = {
  cloudPoints: null,
  barrierMesh: null,
  waveLine: null
};

function buildStation4QuantumWell() {
  const group = new THREE.Group();
  stationGroups.quantumwell = group;

  // 3D Infinite Potential Box
  const boxGeo = new THREE.BoxGeometry(4.4, 4.4, 4.4);
  const boxMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.16,
    roughness: 0.1
  });
  const box = new THREE.Mesh(boxGeo, boxMat);
  box.position.set(0, 2.2, 0);
  group.add(box);

  const boxEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(boxGeo),
    new THREE.LineBasicMaterial({ color: 0x00f0ff, linewidth: 2 })
  );
  boxEdges.position.copy(box.position);
  group.add(boxEdges);

  // Probability Density Cloud (|ψ|² Points)
  const count = 1400;
  const ptsGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 3.8;
    pos[i * 3 + 1] = 2.2 + (Math.random() - 0.5) * 3.8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
  }
  ptsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ptsMat = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.08,
    transparent: true,
    opacity: 0.85
  });
  const cloud = new THREE.Points(ptsGeo, ptsMat);
  group.add(cloud);
  qwObjects.cloudPoints = cloud;

  // Tunneling Barrier & Wave Line (for Tunneling Submode)
  const barrier = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 3.2, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35, roughness: 0.2 })
  );
  barrier.position.set(0, 1.8, 0);
  barrier.visible = false;
  group.add(barrier);
  qwObjects.barrierMesh = barrier;

  const waveLineGeo = new THREE.BufferGeometry();
  const wavePos = new Float32Array(160 * 3);
  waveLineGeo.setAttribute('position', new THREE.BufferAttribute(wavePos, 3));
  const waveLine = new THREE.Line(waveLineGeo, new THREE.LineBasicMaterial({ color: 0x00f0ff, linewidth: 3 }));
  waveLine.visible = false;
  group.add(waveLine);
  qwObjects.waveLine = waveLine;

  scene.add(group);
}

function updateStation4QuantumWell(t) {
  if (appState.qw.submode === 'tunneling' && qwObjects.waveLine) {
    const pos = qwObjects.waveLine.geometry.attributes.position.array;
    const { energy, u0, width } = appState.qw;
    for (let i = 0; i <= 160; i++) {
      const fx = i / 160;
      const x = -5 + fx * 10;
      let yOffset = 0;
      if (fx < 0.42) {
        yOffset = 0.65 * Math.sin(fx * 35 - t * 4.5);
      } else if (fx <= 0.58) {
        const decay = energy < u0 ? Math.exp(-(fx - 0.42) * 14 * Math.sqrt(u0 - energy) * (width / 0.1)) : Math.cos((fx - 0.42) * 25);
        yOffset = 0.65 * decay * Math.sin(0.42 * 35 - t * 4.5);
      } else {
        const transAmp = energy < u0 ? Math.exp(-0.16 * 14 * Math.sqrt(u0 - energy) * (width / 0.1)) : 0.85;
        yOffset = 0.65 * transAmp * Math.sin((fx - 0.16) * 35 - t * 4.5);
      }
      pos[i * 3] = x;
      pos[i * 3 + 1] = 1.8 + yOffset;
      pos[i * 3 + 2] = 0;
    }
    qwObjects.waveLine.geometry.attributes.position.needsUpdate = true;
  }
}
