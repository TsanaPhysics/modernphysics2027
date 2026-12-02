/**
 * Master Application Orchestrator & Event Controller
 * Reference: RBRU NextGen Virtual Lab 2026 — ผศ.ดร.ชีวะ ทัศนา
 */

function switchStation(stationKey) {
  appState.station = stationKey;
  playLabSound('click');

  // Update Main Navigation Tabs
  document.querySelectorAll('.station-tab').forEach((btn) => {
    const isCurrent = (btn.dataset.station === stationKey);
    btn.className = isCurrent
      ? 'station-tab px-3 py-1.5 rounded-lg text-xs font-semibold transition-all bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30 whitespace-nowrap'
      : 'station-tab px-3 py-1.5 rounded-lg text-xs font-semibold transition-all bg-slate-800/80 text-slate-300 hover:bg-slate-700 whitespace-nowrap';
  });

  // Switch Right-hand Control Decks
  document.querySelectorAll('.station-controls').forEach((deck) => {
    deck.classList.add('hidden');
    deck.classList.remove('flex');
  });
  const activeDeck = document.getElementById(`controls-${stationKey}`);
  if (activeDeck) {
    activeDeck.classList.remove('hidden');
    activeDeck.classList.add('flex');
  }

  setStationVisibility(stationKey);
  updateTelemetryAndEquations();
  drawOscilloscope();
}

function updateTelemetryAndEquations() {
  const st = appState.station;

  if (st === 'photoelectric') {
    const { phi, wavelength, voltage, intensity } = appState.pe;
    const E = HC_EV_NM / wavelength;
    const kMax = Math.max(0, E - phi);
    const f_pHz = (C_LIGHT / (wavelength * 1e-9)) / 1e15;
    const V_s = kMax;
    const I_sat = (intensity / 100) * 80;
    let I_meas = 0;
    if (voltage >= 0) {
      I_meas = I_sat * (1 - Math.exp(-voltage / 0.8));
    } else if (voltage > -kMax) {
      I_meas = I_sat * Math.pow(1 + voltage / kMax, 2);
    }

    document.getElementById('meter-1-label').textContent = 'พลังงานโฟตอน (E)';
    document.getElementById('meter-1-value').textContent = `${E.toFixed(2)} eV`;
    document.getElementById('meter-1-sub').textContent = `f = ${f_pHz.toFixed(2)} PHz`;

    document.getElementById('meter-2-label').textContent = 'พลังงานจลน์สูงสุด (K_max)';
    document.getElementById('meter-2-value').textContent = `${kMax.toFixed(2)} eV`;
    document.getElementById('meter-2-sub').textContent = `V_s = ${V_s.toFixed(2)} V`;

    document.getElementById('meter-3-label').textContent = 'โวลต์มิเตอร์ (V)';
    document.getElementById('meter-3-value').textContent = `${voltage >= 0 ? '+' : ''}${voltage.toFixed(2)} V`;
    document.getElementById('meter-3-sub').textContent = voltage >= 0 ? 'ศักย์เร่งอิเล็กตรอน' : 'ศักย์ต้าน/หยุดยั้ง';

    document.getElementById('meter-4-label').textContent = 'แอมมิเตอร์ (I)';
    document.getElementById('meter-4-value').textContent = `${I_meas.toFixed(1)} μA`;
    document.getElementById('meter-4-sub').textContent = `Φ = ${phi.toFixed(2)} eV`;

    document.getElementById('formula-live-box').textContent = `K_max = hc/λ - Φ = (${HC_EV_NM.toFixed(0)}/${wavelength}) - ${phi} = ${kMax.toFixed(2)} eV`;
    document.getElementById('live-phenomenon-badge').textContent = E > phi ? 'สถานะ: โฟโตอิเล็กตรอนหลุดจากแคโทด (hν > Φ)' : 'สถานะ: พลังงานต่ำกว่าฟังก์ชันงาน ไม่เกิดโฟโตอิเล็กตรอน';
    document.getElementById('viewport-station-title').textContent = 'สถานีที่ 1: ชุดทดลองปรากฏการณ์โฟโตอิเล็กตริก (Hertz & Millikan)';
    document.getElementById('viewport-chapter-ref').textContent = 'ภาพที่ 1.6 - 1.8 | ตารางที่ 1.2 (หน้า 16-23)';
  } else if (st === 'compton') {
    const { lambda0, theta } = appState.compton;
    const dLambda = LAMBDA_COMPTON_NM * (1 - Math.cos((theta * Math.PI) / 180));
    const lambdaPrime = lambda0 + dLambda;
    const E0_keV = (HC_EV_NM / lambda0) / 1000;
    const E_prime_keV = (HC_EV_NM / lambdaPrime) / 1000;
    const K_electron_keV = E0_keV - E_prime_keV;

    document.getElementById('meter-1-label').textContent = 'ความยาวคลื่นเดิม (λ₀)';
    document.getElementById('meter-1-value').textContent = `${lambda0.toFixed(4)} nm`;
    document.getElementById('meter-1-sub').textContent = `E₀ = ${E0_keV.toFixed(2)} keV`;

    document.getElementById('meter-2-label').textContent = 'ความยาวคลื่นกระเจิง (λ\')';
    document.getElementById('meter-2-value').textContent = `${lambdaPrime.toFixed(4)} nm`;
    document.getElementById('meter-2-sub').textContent = `E\' = ${E_prime_keV.toFixed(2)} keV`;

    document.getElementById('meter-3-label').textContent = 'คอมป์ตันชิฟต์ (Δλ)';
    document.getElementById('meter-3-value').textContent = `${(dLambda * 1000).toFixed(2)} pm`;
    document.getElementById('meter-3-sub').textContent = `θ = ${theta}°`;

    document.getElementById('meter-4-label').textContent = 'พลังงานจลน์อิเล็กตรอนถอยร่น';
    document.getElementById('meter-4-value').textContent = `${K_electron_keV.toFixed(2)} keV`;
    document.getElementById('meter-4-sub').textContent = 'Recoil Electron K_e';

    document.getElementById('formula-live-box').textContent = `Δλ = λ_c(1 - cos ${theta}°) = 2.426 × ${(1 - Math.cos((theta*Math.PI)/180)).toFixed(3)} = ${(dLambda*1000).toFixed(2)} pm`;
    document.getElementById('live-phenomenon-badge').textContent = `สถานะ: หัววัดตรวจจับรังสีเอ็กซ์ที่มุม ${theta}° (Δλ = ${(dLambda * 1000).toFixed(2)} pm)`;
    document.getElementById('viewport-station-title').textContent = 'สถานีที่ 2: การกระเจิงของคอมป์ตัน (Compton Scattering & Recoil Electron)';
    document.getElementById('viewport-chapter-ref').textContent = 'ภาพที่ 1.9 - 1.10 | ตัวอย่างที่ 1.7 (หน้า 24-32)';
  } else if (st === 'diffraction') {
    const { voltage, angle } = appState.diff;
    const lambda_nm = 1.226 / Math.sqrt(voltage);
    document.getElementById('meter-1-label').textContent = 'ความต่างศักย์เร่ง (ΔV)';
    document.getElementById('meter-1-value').textContent = `${voltage} V`;
    document.getElementById('meter-1-sub').textContent = 'Davisson Voltage';

    document.getElementById('meter-2-label').textContent = 'ความยาวคลื่นเดอบรอยล์';
    document.getElementById('meter-2-value').textContent = `${lambda_nm.toFixed(3)} nm`;
    document.getElementById('meter-2-sub').textContent = 'λ = 1.226/√V';

    document.getElementById('meter-3-label').textContent = 'มุมตรวจวัด (φ)';
    document.getElementById('meter-3-value').textContent = `${angle}°`;
    document.getElementById('meter-3-sub').textContent = 'Bragg Peak Angle';

    document.getElementById('meter-4-label').textContent = 'โมเมนตัมอิเล็กตรอน (p)';
    document.getElementById('meter-4-value').textContent = `${(Math.sqrt(2 * M_ELECTRON * E_CHARGE * voltage) * 1e24).toFixed(2)}×10⁻²⁴`;
    document.getElementById('meter-4-sub').textContent = 'kg·m/s';

    document.getElementById('formula-live-box').textContent = `λ = h/p = 1.226 / √${voltage} = ${lambda_nm.toFixed(3)} nm | d sin ${angle}° = λ`;
    document.getElementById('live-phenomenon-badge').textContent = (voltage === 54 && angle === 50) ? 'สถานะ: ตรวจพบพีคการแทรกสอดสร้างเสริมเดวิสสัน-เจอร์เมอร์ (54 V, 50°)' : 'สถานะ: อิเล็กตรอนประพฤติตัวเป็นคลื่นสสารตามสมมติฐานเดอบรอยล์';
    document.getElementById('viewport-station-title').textContent = 'สถานีที่ 3: คลื่นสสารเดอบรอยล์และการเลี้ยวเบนของอิเล็กตรอน';
    document.getElementById('viewport-chapter-ref').textContent = 'ภาพที่ 2.2 - 2.9 | ตัวอย่างที่ 2.3 (หน้า 37-50)';
  } else if (st === 'quantumwell') {
    const { energy, u0, width } = appState.qw;
    const T_coef = energy < u0 ? Math.exp(-2 * Math.sqrt(2 * M_ELECTRON * E_CHARGE * (u0 - energy)) / (H_PLANCK / (2 * Math.PI)) * (width * 1e-9)) : 1.0;
    document.getElementById('meter-1-label').textContent = 'พลังงานอนุภาค (E)';
    document.getElementById('meter-1-value').textContent = `${energy.toFixed(1)} eV`;
    document.getElementById('meter-1-sub').textContent = 'Particle Energy';

    document.getElementById('meter-2-label').textContent = 'ความสูงกำแพงศักย์ (U₀)';
    document.getElementById('meter-2-value').textContent = `${u0.toFixed(1)} eV`;
    document.getElementById('meter-2-sub').textContent = 'Barrier Potential';

    document.getElementById('meter-3-label').textContent = 'ความกว้างกำแพง (L)';
    document.getElementById('meter-3-value').textContent = `${width.toFixed(2)} nm`;
    document.getElementById('meter-3-sub').textContent = 'Barrier Width';

    document.getElementById('meter-4-label').textContent = 'โอกาสทะลุผ่าน (T)';
    document.getElementById('meter-4-value').textContent = `${(T_coef * 100).toFixed(2)}%`;
    document.getElementById('meter-4-sub').textContent = 'Tunneling Probability';

    document.getElementById('formula-live-box').textContent = `T ≈ exp(-2KL) = exp(-2 × √[2m(U₀-E)]/ℏ × L) = ${(T_coef * 100).toFixed(2)}%`;
    document.getElementById('live-phenomenon-badge').textContent = `สถานะ: การจำลองการลอดอุโมงค์ศักย์ควอนตัม (Quantum Tunneling)`;
    document.getElementById('viewport-station-title').textContent = 'สถานีที่ 4: กล่องศักย์ 3 มิติ และการทะลุผ่านกำแพงศักย์ควอนตัม';
    document.getElementById('viewport-chapter-ref').textContent = 'ภาพที่ 3.1 - 3.4 & 4.6 - 4.7 | ตารางที่ 4.1 - 4.2 (หน้า 86-127)';
  } else if (st === 'relativity') {
    const { submode, beta } = appState.rel;
    const gamma = 1 / Math.sqrt(Math.max(0.001, 1 - beta * beta));
    const L_contract = (10.0 / gamma).toFixed(2);

    if (submode === 'contraction') {
      document.getElementById('meter-1-label').textContent = 'ความเร็วสัมพัทธ์ (u/c)';
      document.getElementById('meter-1-value').textContent = `${beta.toFixed(2)} c`;
      document.getElementById('meter-1-sub').textContent = `u = ${(beta * 299792).toFixed(0)} km/s`;

      document.getElementById('meter-2-label').textContent = 'ตัวคูณโลเร็นตซ์ (γ)';
      document.getElementById('meter-2-value').textContent = `${gamma.toFixed(3)}`;
      document.getElementById('meter-2-sub').textContent = 'Lorentz Factor';

      document.getElementById('meter-3-label').textContent = 'ความยาวที่หดสั้น (L)';
      document.getElementById('meter-3-value').textContent = `${L_contract} m`;
      document.getElementById('meter-3-sub').textContent = `L₀ = 10.0 m (หด ${((1 - 1/gamma)*100).toFixed(1)}%)`;

      document.getElementById('meter-4-label').textContent = 'เวลาที่ยืดออก (Δt)';
      document.getElementById('meter-4-value').textContent = `${gamma.toFixed(2)} Δt₀`;
      document.getElementById('meter-4-sub').textContent = 'Time Dilation';

      document.getElementById('formula-live-box').textContent = `L = L₀/γ = 10.0 / ${gamma.toFixed(3)} = ${L_contract} m | Δt = γ Δt₀ = ${gamma.toFixed(3)} Δt₀`;
      document.getElementById('live-phenomenon-badge').textContent = `สถานะ: สัมพัทธภาพพิเศษ — การหดสั้นของความยาว & การยืดของเวลา (γ = ${gamma.toFixed(3)})`;
    } else if (submode === 'michelson') {
      document.getElementById('meter-1-label').textContent = 'ความเร็วโลก/อีเธอร์ (v/c)';
      document.getElementById('meter-1-value').textContent = `${beta.toFixed(2)} c`;
      document.getElementById('meter-1-sub').textContent = 'Ether Wind';

      document.getElementById('meter-2-label').textContent = 'มุมหมุนแท่น (θ)';
      document.getElementById('meter-2-value').textContent = `${appState.rel.tableAngle}°`;
      document.getElementById('meter-2-sub').textContent = 'Table Rotation';

      document.getElementById('meter-3-label').textContent = 'ผลเลื่อนริ้วการแทรกสอด';
      document.getElementById('meter-3-value').textContent = appState.rel.etherHypothesis ? 'ΔN ≈ 0.4 ริ้ว' : 'ΔN = 0.00 ริ้ว';
      document.getElementById('meter-3-sub').textContent = appState.rel.etherHypothesis ? 'ทฤษฎีอีเธอร์' : 'ผลจริงของไมเคิลสัน';

      document.getElementById('meter-4-label').textContent = 'ความเร็วแสง (c)';
      document.getElementById('meter-4-value').textContent = '3.00×10⁸ m/s';
      document.getElementById('meter-4-sub').textContent = 'คงที่ทุกกรอบอ้างอิง';

      document.getElementById('formula-live-box').textContent = `Δt = (2L/c) × [1/(1-β²) - 1/√(1-β²)] → ผลการทดลองจริง ΔN = 0 (ไม่มีอีเธอร์)`;
      document.getElementById('live-phenomenon-badge').textContent = `สถานะ: การทดลองของไมเคิลสัน-มอร์เลย์ (ยืนยันความเร็วแสงคงที่ทุกกรอบ)`;
    } else if (submode === 'velocity') {
      const u = beta;
      const vPrime = appState.rel.missileBetaPrime;
      const v_rel = (u + vPrime) / (1 + u * vPrime);
      const dopplerFactor = Math.sqrt((1 - u) / (1 + u));

      document.getElementById('meter-1-label').textContent = 'ความเร็วยาน O\' (u)';
      document.getElementById('meter-1-value').textContent = `${u.toFixed(2)} c`;
      document.getElementById('meter-1-sub').textContent = 'Ship Velocity';

      document.getElementById('meter-2-label').textContent = 'ความเร็วมิสไซล์ในยาน (v\')';
      document.getElementById('meter-2-value').textContent = `${vPrime.toFixed(2)} c`;
      document.getElementById('meter-2-sub').textContent = 'Missile in O\'';

      document.getElementById('meter-3-label').textContent = 'ความเร็วรวมเทียบโลก (v)';
      document.getElementById('meter-3-value').textContent = `${v_rel.toFixed(3)} c`;
      document.getElementById('meter-3-sub').textContent = `(คลาสสิก: ${(u+vPrime).toFixed(2)}c)`;

      document.getElementById('meter-4-label').textContent = 'ดอปเปลอร์ เรดชิฟต์';
      document.getElementById('meter-4-value').textContent = `${(dopplerFactor * 550).toFixed(0)} nm`;
      document.getElementById('meter-4-sub').textContent = 'λ_obs (λ₀ = 550 nm)';

      document.getElementById('formula-live-box').textContent = `v = (u + v') / (1 + uv'/c²) = (${u.toFixed(2)} + ${vPrime.toFixed(2)}) / (1 + ${(u*vPrime).toFixed(2)}) = ${v_rel.toFixed(3)} c`;
      document.getElementById('live-phenomenon-badge').textContent = `สถานะ: กฎการบวกความเร็วสัมพัทธ์ของไอน์สไตน์ (v < c เสมอ)`;
    } else if (submode === 'massenergy') {
      const m0_MeV = appState.rel.particleType === 'proton' ? 938.27 : 0.511;
      const E_total = gamma * m0_MeV;
      const E_k = (gamma - 1) * m0_MeV;
      const p_MeV_c = gamma * m0_MeV * beta;

      document.getElementById('meter-1-label').textContent = 'มวลนิ่ง (E₀ = m₀c²)';
      document.getElementById('meter-1-value').textContent = `${m0_MeV.toFixed(1)} MeV`;
      document.getElementById('meter-1-sub').textContent = appState.rel.particleType === 'proton' ? 'โปรตอน' : 'อิเล็กตรอน';

      document.getElementById('meter-2-label').textContent = 'พลังงานรวม (E = γm₀c²)';
      document.getElementById('meter-2-value').textContent = `${E_total.toFixed(1)} MeV`;
      document.getElementById('meter-2-sub').textContent = `γ = ${gamma.toFixed(3)}`;

      document.getElementById('meter-3-label').textContent = 'พลังงานจลน์ (E_k)';
      document.getElementById('meter-3-value').textContent = `${E_k.toFixed(1)} MeV`;
      document.getElementById('meter-3-sub').textContent = 'E_k = (γ - 1)m₀c²';

      document.getElementById('meter-4-label').textContent = 'โมเมนตัมสัมพัทธ์ (p)';
      document.getElementById('meter-4-value').textContent = `${p_MeV_c.toFixed(1)} MeV/c`;
      document.getElementById('meter-4-sub').textContent = 'p = γm₀u';

      document.getElementById('formula-live-box').textContent = `E² = (pc)² + (m₀c²)² = (${p_MeV_c.toFixed(1)})² + (${m0_MeV.toFixed(1)})² = (${E_total.toFixed(1)} MeV)²`;
      document.getElementById('live-phenomenon-badge').textContent = `สถานะ: มวล พลังงาน และโมเมนตัมสัมพัทธภาพตามสัจพจน์ E = mc²`;
    }

    document.getElementById('viewport-station-title').textContent = 'สถานีที่ 5: สัมพัทธภาพพิเศษ (Special Relativity Masterclass)';
    document.getElementById('viewport-chapter-ref').textContent = 'ภาพที่ 5.4 - 5.5 & 5.10 - 5.13 (หน้า 141-175)';
  }
}

function wireEventListeners() {
  // Navigation Tabs
  document.querySelectorAll('.station-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchStation(btn.dataset.station));
  });

  // Topbar Controls
  document.getElementById('btn-toggle-cam').addEventListener('click', toggleCameraFeed);
  document.getElementById('btn-toggle-sim-hand').addEventListener('click', () => enableSimulatedHand(!appState.simHandActive));
  document.getElementById('btn-toggle-audio').addEventListener('click', () => {
    appState.audioEnabled = !appState.audioEnabled;
    document.getElementById('audio-icon').textContent = appState.audioEnabled ? '🔊' : '🔇';
    if (appState.audioEnabled) playLabSound('click');
  });
  document.getElementById('btn-toggle-meter-mode').addEventListener('click', () => {
    appState.meterMode = (appState.meterMode === 'digital') ? 'analog' : 'digital';
    document.getElementById('digital-meters-container').classList.toggle('hidden', appState.meterMode === 'analog');
    document.getElementById('analog-meters-container').classList.toggle('hidden', appState.meterMode === 'digital');
    document.getElementById('meter-display-mode-name').textContent = (appState.meterMode === 'digital') ? 'ดิจิทัล' : 'เข็มอนาล็อก';
    document.getElementById('meter-mode-label').textContent = (appState.meterMode === 'digital') ? 'เข็มอนาล็อก' : 'ดิจิทัล LCD';
    playLabSound('click');
  });
  document.getElementById('btn-open-theory').addEventListener('click', () => {
    document.getElementById('theory-modal').classList.remove('hidden');
    document.getElementById('theory-modal').classList.add('flex');
    playLabSound('click');
  });
  document.getElementById('btn-close-theory').addEventListener('click', () => {
    document.getElementById('theory-modal').classList.add('hidden');
    document.getElementById('theory-modal').classList.remove('flex');
    playLabSound('click');
  });
  document.getElementById('btn-cam-minimize').addEventListener('click', () => {
    document.getElementById('cam-box-container').classList.toggle('minimized');
  });

  // Camera Presets
  document.getElementById('btn-cam-front').addEventListener('click', () => {
    camera.position.set(0, 5.5, 13.5);
    if (orbitControls) { orbitControls.target.set(0, 1.2, 0); orbitControls.update(); }
    playLabSound('click');
  });
  document.getElementById('btn-cam-closeup').addEventListener('click', () => {
    camera.position.set(0, 2.8, 6.0);
    if (orbitControls) { orbitControls.target.set(0, 1.8, 0); orbitControls.update(); }
    playLabSound('click');
  });
  document.getElementById('btn-cam-top').addEventListener('click', () => {
    camera.position.set(0, 16.0, 0.1);
    if (orbitControls) { orbitControls.target.set(0, 0, 0); orbitControls.update(); }
    playLabSound('click');
  });
  document.getElementById('btn-toggle-pause').addEventListener('click', () => {
    appState.paused = !appState.paused;
    document.getElementById('btn-toggle-pause').textContent = appState.paused ? '▶ เล่น' : '⏸ หยุด';
    playLabSound('pulse');
  });

  // Station 1: Photoelectric
  const peMetal = document.getElementById('pe-metal');
  if (peMetal) {
    peMetal.addEventListener('change', (e) => {
      appState.pe.metal = e.target.value;
      appState.pe.phi = METALS_DATA[e.target.value].phi;
      if (peObjects.cathodeMesh) {
        peObjects.cathodeMesh.material.color.setHex(METALS_DATA[e.target.value].color);
      }
      updateTelemetryAndEquations();
      drawOscilloscope();
      playLabSound('click');
    });
  }

  const peWavelength = document.getElementById('pe-wavelength');
  if (peWavelength) {
    peWavelength.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      appState.pe.wavelength = val;
      document.getElementById('pe-wavelength-val').textContent = `${val} nm`;
      if (peObjects.lightBeam) {
        peObjects.lightBeam.material.color.setHex(val < 400 ? 0xa855f7 : val < 500 ? 0x00f0ff : val < 600 ? 0x22c55e : 0xef4444);
      }
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  const peIntensity = document.getElementById('pe-intensity');
  if (peIntensity) {
    peIntensity.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      appState.pe.intensity = val;
      document.getElementById('pe-intensity-val').textContent = `${val}%`;
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  const peVoltage = document.getElementById('pe-voltage');
  if (peVoltage) {
    peVoltage.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      appState.pe.voltage = val;
      document.getElementById('pe-voltage-val').textContent = `${val >= 0 ? '+' : ''}${val.toFixed(2)} V`;
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  // Station 2: Compton
  const compLambda0 = document.getElementById('comp-lambda0');
  if (compLambda0) {
    compLambda0.addEventListener('input', (e) => {
      appState.compton.lambda0 = parseFloat(e.target.value);
      document.getElementById('comp-lambda0-val').textContent = `${appState.compton.lambda0.toFixed(4)} nm`;
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  const compTheta = document.getElementById('comp-theta');
  if (compTheta) {
    compTheta.addEventListener('input', (e) => {
      appState.compton.theta = parseInt(e.target.value);
      document.getElementById('comp-theta-val').textContent = `${appState.compton.theta}°`;
      if (comptonObjects.detectorArm) {
        comptonObjects.detectorArm.rotation.y = (appState.compton.theta * Math.PI) / 180;
      }
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  document.getElementById('btn-comp-fire').addEventListener('click', () => {
    appState.compton.pulseTime = 0;
    playLabSound('recoil');
  });

  // Station 3: Diffraction
  const diffVoltage = document.getElementById('diff-voltage');
  if (diffVoltage) {
    diffVoltage.addEventListener('input', (e) => {
      appState.diff.voltage = parseInt(e.target.value);
      document.getElementById('diff-voltage-val').textContent = `${appState.diff.voltage} V`;
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  const diffAngle = document.getElementById('diff-angle');
  if (diffAngle) {
    diffAngle.addEventListener('input', (e) => {
      appState.diff.angle = parseInt(e.target.value);
      document.getElementById('diff-angle-val').textContent = `${appState.diff.angle}°`;
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  // Station 5: Relativity Submodes Switch
  const relSubmode = document.getElementById('rel-submode');
  if (relSubmode) {
    relSubmode.addEventListener('change', (e) => {
      setRelativitySubmode(e.target.value);
      updateTelemetryAndEquations();
      drawOscilloscope();
      playLabSound('click');
    });
  }

  const relBeta = document.getElementById('rel-beta');
  if (relBeta) {
    relBeta.addEventListener('input', (e) => {
      appState.rel.beta = parseFloat(e.target.value);
      document.getElementById('rel-beta-val').textContent = `${appState.rel.beta.toFixed(2)} c`;
      updateTelemetryAndEquations();
      drawOscilloscope();
    });
  }

  const relAngle = document.getElementById('rel-angle');
  if (relAngle) {
    relAngle.addEventListener('input', (e) => {
      appState.rel.tableAngle = parseInt(e.target.value);
      document.getElementById('rel-angle-val').textContent = `${appState.rel.tableAngle}°`;
      if (relObjects.tableGroup) {
        relObjects.tableGroup.rotation.y = (appState.rel.tableAngle * Math.PI) / 180;
      }
    });
  }

  const relEtherToggle = document.getElementById('rel-ether-toggle');
  if (relEtherToggle) {
    relEtherToggle.addEventListener('change', (e) => {
      appState.rel.etherHypothesis = e.target.checked;
      updateTelemetryAndEquations();
      playLabSound('click');
    });
  }

  // Data Logger Buttons
  document.getElementById('btn-record-datapoint').addEventListener('click', recordDataPoint);
  document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
  document.getElementById('btn-clear-log').addEventListener('click', () => {
    appState.logEntries = [];
    renderLogTable();
    playLabSound('click');
  });
}

function recordDataPoint() {
  const st = appState.station;
  const id = appState.logEntries.length + 1;
  let entry = null;

  if (st === 'photoelectric') {
    const { metal, wavelength, voltage } = appState.pe;
    const E = (HC_EV_NM / wavelength).toFixed(2);
    const V_s = (E - appState.pe.phi).toFixed(2);
    entry = { id, station: 'โฟโตอิเล็กตริก', param: `โลหะ: ${metal}, λ: ${wavelength} nm`, res1: `E = ${E} eV`, res2: `V_s = ${V_s} V` };
  } else if (st === 'compton') {
    const { lambda0, theta } = appState.compton;
    const dL = (LAMBDA_COMPTON_NM * (1 - Math.cos((theta * Math.PI) / 180)) * 1000).toFixed(2);
    entry = { id, station: 'คอมป์ตัน', param: `λ₀: ${lambda0} nm, θ: ${theta}°`, res1: `Δλ = ${dL} pm`, res2: `λ' = ${(lambda0 + dL/1000).toFixed(4)} nm` };
  } else if (st === 'diffraction') {
    const { voltage, angle } = appState.diff;
    const l = (1.226 / Math.sqrt(voltage)).toFixed(3);
    entry = { id, station: 'การเลี้ยวเบน', param: `V = ${voltage} V, φ = ${angle}°`, res1: `λ = ${l} nm`, res2: `พีคเดวิสสัน` };
  } else if (st === 'quantumwell') {
    const { energy, u0, width } = appState.qw;
    entry = { id, station: 'กล่องควอนตัม', param: `E = ${energy} eV, U₀ = ${u0} eV`, res1: `L = ${width} nm`, res2: `Tunneling` };
  } else if (st === 'relativity') {
    const { beta, submode } = appState.rel;
    const gamma = (1 / Math.sqrt(Math.max(0.001, 1 - beta * beta))).toFixed(3);
    entry = { id, station: `สัมพัทธภาพ (${submode})`, param: `u/c = ${beta.toFixed(2)}`, res1: `γ = ${gamma}`, res2: `L/L₀ = ${(1/gamma).toFixed(3)}` };
  }

  if (entry) {
    appState.logEntries.push(entry);
    renderLogTable();
    playLabSound('beep');
  }
}

function renderLogTable() {
  const tbody = document.getElementById('log-table-body');
  if (!tbody) return;
  if (appState.logEntries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-3 text-center text-slate-500 font-sans text-xs">ยังไม่มีข้อมูล — กดปุ่ม "+ บันทึกค่า" บนหน้าปัดเครื่องมือวัด</td></tr>`;
    return;
  }
  tbody.innerHTML = appState.logEntries.slice(-10).reverse().map(e => `
    <tr class="hover:bg-slate-800/40 transition">
      <td class="py-1 px-1.5 text-slate-400">${e.id}</td>
      <td class="py-1 px-1.5 font-sans font-medium text-cyan-300">${e.station}</td>
      <td class="py-1 px-1.5 text-slate-300">${e.param}</td>
      <td class="py-1 px-1.5 text-emerald-300 font-bold">${e.res1}</td>
      <td class="py-1 px-1.5 text-amber-300">${e.res2}</td>
    </tr>
  `).join('');
}

function exportCSV() {
  if (appState.logEntries.length === 0) return;
  let csv = 'Index,Station,Parameters,Measurement_1,Measurement_2\n';
  appState.logEntries.forEach(e => {
    csv += `${e.id},"${e.station}","${e.param}","${e.res1}","${e.res2}"\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rbru_lab_data_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  playLabSound('click');
}

// 60 FPS Animation Master Loop
function animate() {
  requestAnimationFrame(animate);

  if (orbitControls) orbitControls.update();

  if (!appState.paused) {
    appState.simTime += 0.016;
    const t = appState.simTime;

    updateSimulatedHand(t);

    if (appState.station === 'photoelectric') {
      updateStation1Photoelectric(t);
    } else if (appState.station === 'compton') {
      updateStation2Compton(t);
    } else if (appState.station === 'diffraction') {
      updateStation3Diffraction(t);
    } else if (appState.station === 'quantumwell') {
      updateStation4QuantumWell(t);
    } else if (appState.station === 'relativity') {
      updateStation5Relativity(t);
    }
  }

  updateAllAnalogMeters();

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

// Bootstrap
window.addEventListener('DOMContentLoaded', () => {
  initThreeJS();
  buildStation1Photoelectric();
  buildStation2Compton();
  buildStation3Diffraction();
  buildStation4QuantumWell();
  buildStation5Relativity();

  setStationVisibility('photoelectric');
  wireEventListeners();
  updateTelemetryAndEquations();
  drawOscilloscope();
  animate();
});
