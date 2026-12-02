/**
 * Multi-Channel Real-time Oscilloscope & Spectrometer Plotter
 */
function drawOscilloscope() {
  const canvas = document.getElementById('scope-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.clientWidth;
  const H = canvas.height = canvas.clientHeight;

  ctx.fillStyle = '#060a15';
  ctx.fillRect(0, 0, W, H);

  // Optical Grid Lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  const dx = W / 10;
  const dy = H / 6;
  for (let x = 0; x <= W; x += dx) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += dy) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  const st = appState.station;
  if (st === 'photoelectric') {
    const { phi, wavelength, voltage, intensity } = appState.pe;
    const E = HC_EV_NM / wavelength;
    const kMax = Math.max(0, E - phi);
    const I_sat = (intensity / 100) * 80;

    // Characteristic Curve I-V
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let px = 0; px <= W; px += 2) {
      const v = -5 + (px / W) * 10;
      let iVal = 0;
      if (v < -kMax) iVal = 0;
      else if (v < 0) iVal = I_sat * Math.pow(1 + v / kMax, 2);
      else iVal = I_sat * (1 - Math.exp(-v / 0.8));
      const py = H * 0.88 - (iVal / 100) * (H * 0.75);
      if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Working Point Highlight Marker
    const curPx = ((voltage + 5) / 10) * W;
    let curI = 0;
    if (voltage < -kMax) curI = 0;
    else if (voltage < 0) curI = I_sat * Math.pow(1 + voltage / kMax, 2);
    else curI = I_sat * (1 - Math.exp(-voltage / 0.8));
    const curPy = H * 0.88 - (curI / 100) * (H * 0.75);

    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(curPx, curPy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = '#facc15'; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
  } else if (st === 'compton') {
    const { lambda0, theta } = appState.compton;
    const dLambda = LAMBDA_COMPTON_NM * (1 - Math.cos((theta * Math.PI) / 180));
    const lambdaPrime = lambda0 + dLambda;

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < W; x += 2) {
      const l = 0.08 + (x / W) * 0.05;
      const y1 = Math.exp(-Math.pow((l - lambda0) / 0.0018, 2)) * 0.7;
      const y2 = Math.exp(-Math.pow((l - lambdaPrime) / 0.0022, 2)) * 0.55;
      const py = H * 0.9 - (y1 + y2) * (H * 0.75);
      if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
    }
    ctx.stroke();
  } else if (st === 'diffraction') {
    const { voltage } = appState.diff;
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x < W; x += 2) {
      const phiDeg = 15 + (x / W) * 70;
      const peak = Math.exp(-Math.pow((phiDeg - 50) / 8, 2)) * (voltage / 54) * 0.8;
      const bg = 0.15;
      const py = H * 0.9 - (peak + bg) * (H * 0.75);
      if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
    }
    ctx.stroke();
  } else if (st === 'quantumwell') {
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x < W; x += 2) {
      const fx = x / W;
      const y = Math.sin(fx * Math.PI * 2) * 0.35 + 0.5;
      const py = H * (1 - y);
      if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
    }
    ctx.stroke();
  } else if (st === 'relativity') {
    const { beta } = appState.rel;
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x < W; x += 2) {
      const b = (x / W) * 0.99;
      const L_ratio = Math.sqrt(1 - b * b);
      const py = H * 0.9 - L_ratio * (H * 0.75);
      if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }
}
