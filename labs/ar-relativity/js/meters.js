/**
 * Dual Meter Engine: Digital LCD Telemetry + Spring-Damped Analog Needle Gauges
 * Physics: Second-Order Damped Harmonic Oscillator with Anti-Parallax Mirror Strip
 */
class DampedNeedle {
  constructor(damping = 0.84, spring = 0.18) {
    this.angle = 0;
    this.velocity = 0;
    this.damping = damping;
    this.spring = spring;
  }
  update(targetAngle) {
    const force = (targetAngle - this.angle) * this.spring;
    this.velocity = (this.velocity + force) * this.damping;
    this.angle += this.velocity;
    return this.angle;
  }
}

const needles = {
  m1: new DampedNeedle(),
  m2: new DampedNeedle(),
  m3: new DampedNeedle(),
  m4: new DampedNeedle()
};

function drawAnalogGauge(canvasId, title, minVal, maxVal, currentVal, unit, colorHex = '#00f0ff') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h * 0.88;
  const radius = h * 0.72;

  // Dark Dial Bezel
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, Math.PI, 0);
  ctx.fillStyle = '#091022';
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Anti-Parallax Curved Mirror Strip
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.78, Math.PI * 1.15, Math.PI * 1.85);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Scale Ticks & Labels
  ctx.strokeStyle = '#64748b';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '8px JetBrains Mono';
  ctx.textAlign = 'center';
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const ang = Math.PI * 1.15 + frac * (Math.PI * 0.7);
    const x1 = cx + radius * Math.cos(ang);
    const y1 = cy + radius * Math.sin(ang);
    const x2 = cx + (radius - 7) * Math.cos(ang);
    const y2 = cy + (radius - 7) * Math.sin(ang);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const v = minVal + frac * (maxVal - minVal);
    const tx = cx + (radius - 15) * Math.cos(ang);
    const ty = cy + (radius - 15) * Math.sin(ang);
    ctx.fillText(v >= 10 ? v.toFixed(0) : v.toFixed(1), tx, ty);
  }

  // Needle Target Angle & Dynamic Spring Calculation
  const clampedVal = Math.max(minVal, Math.min(maxVal, currentVal));
  const targetFrac = (clampedVal - minVal) / (maxVal - minVal || 1);
  const targetAng = Math.PI * 1.15 + targetFrac * (Math.PI * 0.7);

  let needleKey = 'm1';
  if (canvasId === 'analog-meter-2') needleKey = 'm2';
  if (canvasId === 'analog-meter-3') needleKey = 'm3';
  if (canvasId === 'analog-meter-4') needleKey = 'm4';
  const liveAngle = needles[needleKey].update(targetAng);

  // Needle Reflection in Mirror Strip
  const shadowAng = liveAngle + 0.02;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + (radius - 4) * Math.cos(shadowAng), cy + (radius - 4) * Math.sin(shadowAng));
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Pointer Needle
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + (radius - 2) * Math.cos(liveAngle), cy + (radius - 2) * Math.sin(liveAngle));
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Center Pivot Cap
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();

  // Unit Readout
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 9px Prompt';
  ctx.fillText(`${clampedVal.toFixed(2)} ${unit}`, cx, cy - 14);
}

function updateAllAnalogMeters() {
  if (appState.meterMode !== 'analog') return;
  if (appState.station === 'photoelectric') {
    const { phi, wavelength, voltage, intensity } = appState.pe;
    const E = HC_EV_NM / wavelength;
    const kMax = Math.max(0, E - phi);
    const I_sat = (intensity / 100) * 80;
    let I_meas = 0;
    if (voltage >= 0) {
      I_meas = I_sat * (1 - Math.exp(-voltage / 0.8));
    } else if (voltage > -kMax) {
      I_meas = I_sat * Math.pow(1 + voltage / kMax, 2);
    }
    drawAnalogGauge('analog-meter-1', 'Photon E', 1, 8, E, 'eV', '#00f0ff');
    drawAnalogGauge('analog-meter-2', 'K_max', 0, 5, kMax, 'eV', '#10b981');
    drawAnalogGauge('analog-meter-3', 'Voltage', -5, 5, voltage, 'V', '#f59e0b');
    drawAnalogGauge('analog-meter-4', 'Current', 0, 100, I_meas, 'μA', '#f43f5e');
  } else if (appState.station === 'compton') {
    const { lambda0, theta } = appState.compton;
    const dLambda = LAMBDA_COMPTON_NM * (1 - Math.cos((theta * Math.PI) / 180));
    drawAnalogGauge('analog-meter-1', 'Lambda0', 0.02, 0.2, lambda0, 'nm', '#00f0ff');
    drawAnalogGauge('analog-meter-2', 'Theta', 0, 180, theta, '°', '#f59e0b');
    drawAnalogGauge('analog-meter-3', 'dLambda', 0, 0.005, dLambda, 'nm', '#10b981');
    drawAnalogGauge('analog-meter-4', 'LambdaPrime', 0.02, 0.205, lambda0 + dLambda, 'nm', '#f43f5e');
  } else if (appState.station === 'diffraction') {
    const { voltage, angle } = appState.diff;
    const lambda = 1.226 / Math.sqrt(voltage);
    drawAnalogGauge('analog-meter-1', 'Voltage', 15, 200, voltage, 'V', '#00f0ff');
    drawAnalogGauge('analog-meter-2', 'Angle', 15, 85, angle, '°', '#f59e0b');
    drawAnalogGauge('analog-meter-3', 'Lambda', 0.05, 0.4, lambda, 'nm', '#10b981');
    drawAnalogGauge('analog-meter-4', 'Intensity', 0, 100, 75, '%', '#f43f5e');
  } else if (appState.station === 'quantumwell') {
    const { energy, u0, width } = appState.qw;
    drawAnalogGauge('analog-meter-1', 'Energy', 0.5, 6, energy, 'eV', '#00f0ff');
    drawAnalogGauge('analog-meter-2', 'Barrier', 1, 8, u0, 'eV', '#f59e0b');
    drawAnalogGauge('analog-meter-3', 'Width', 0.05, 0.3, width, 'nm', '#10b981');
    drawAnalogGauge('analog-meter-4', 'Trans', 0, 1, 0.35, '', '#f43f5e');
  } else if (appState.station === 'relativity') {
    const { beta } = appState.rel;
    const gamma = 1 / Math.sqrt(Math.max(0.001, 1 - beta * beta));
    drawAnalogGauge('analog-meter-1', 'Speed u/c', 0, 0.99, beta, 'c', '#00f0ff');
    drawAnalogGauge('analog-meter-2', 'Gamma', 1, 7.1, gamma, '', '#f59e0b');
    drawAnalogGauge('analog-meter-3', 'L/L0', 0, 1, 1 / gamma, '', '#10b981');
    drawAnalogGauge('analog-meter-4', 'Time Dilation', 1, 7.1, gamma, 't0', '#f43f5e');
  }
}
