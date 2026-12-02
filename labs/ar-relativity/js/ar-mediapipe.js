/**
 * Touchless AR MediaPipe Hands Tracking Pipeline & Simulated Hand Fallback
 */
let handsDetector = null;
let cameraUtilsInstance = null;
const trackingCanvas = document.getElementById('tracking-canvas');
const trackingCtx = trackingCanvas ? trackingCanvas.getContext('2d') : null;
const videoElement = document.getElementById('camera-feed');
const virtualReticle = document.getElementById('virtual-reticle');

const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],
  [13,17],[17,18],[18,19],[19,20],
  [0,17]
];

function initMediaPipeHands() {
  if (typeof Hands === 'undefined') return;
  handsDetector = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
  });
  handsDetector.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
  });
  handsDetector.onResults(onHandResults);
}

function toggleCameraFeed() {
  if (!appState.arCameraActive) {
    startCamera();
  } else {
    stopCamera();
  }
}

function startCamera() {
  if (!videoElement || typeof Camera === 'undefined') {
    enableSimulatedHand(true);
    return;
  }
  if (!handsDetector) initMediaPipeHands();

  cameraUtilsInstance = new Camera(videoElement, {
    onFrame: async () => {
      if (handsDetector && appState.arCameraActive) {
        await handsDetector.send({ image: videoElement });
      }
    },
    width: 320,
    height: 240
  });

  cameraUtilsInstance.start().then(() => {
    appState.arCameraActive = true;
    const btnLabel = document.getElementById('cam-status-label');
    if (btnLabel) btnLabel.textContent = 'ปิดกล้อง AR';
    const dot = document.getElementById('cam-indicator-dot');
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-400 pulse-dot';
    const text = document.getElementById('cam-tracking-text');
    if (text) text.textContent = 'WEBCAM: ON (60 FPS)';
    playLabSound('beep');
  }).catch(() => {
    enableSimulatedHand(true);
  });
}

function stopCamera() {
  if (cameraUtilsInstance) {
    cameraUtilsInstance.stop();
    cameraUtilsInstance = null;
  }
  appState.arCameraActive = false;
  const btnLabel = document.getElementById('cam-status-label');
  if (btnLabel) btnLabel.textContent = 'เปิดกล้อง AR';
  const dot = document.getElementById('cam-indicator-dot');
  if (dot) dot.className = 'w-2 h-2 rounded-full bg-rose-500';
  const text = document.getElementById('cam-tracking-text');
  if (text) text.textContent = 'WEBCAM: OFF';
  if (trackingCtx && trackingCanvas) trackingCtx.clearRect(0, 0, trackingCanvas.width, trackingCanvas.height);
  if (virtualReticle) virtualReticle.style.display = 'none';
  playLabSound('click');
}

function enableSimulatedHand(enable) {
  appState.simHandActive = enable;
  const label = document.getElementById('sim-hand-label');
  if (label) label.textContent = enable ? 'มือจำลอง: เปิด' : 'มือจำลอง: ปิด';
  if (enable) playLabSound('chime');
}

function onHandResults(results) {
  if (!trackingCtx || !trackingCanvas) return;
  trackingCanvas.width = trackingCanvas.clientWidth;
  trackingCanvas.height = trackingCanvas.clientHeight;
  trackingCtx.clearRect(0, 0, trackingCanvas.width, trackingCanvas.height);

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    appState.handDetected = true;
    const landmarks = results.multiHandLandmarks[0];
    drawCyberSkeleton(landmarks);
    processHandGestures(landmarks);
  } else {
    appState.handDetected = false;
    if (virtualReticle) virtualReticle.style.display = 'none';
  }
}

function drawCyberSkeleton(landmarks) {
  const w = trackingCanvas.width;
  const h = trackingCanvas.height;

  trackingCtx.strokeStyle = '#00f0ff';
  trackingCtx.lineWidth = 2.5;
  HAND_CONNECTIONS.forEach(([i, j]) => {
    const p1 = landmarks[i];
    const p2 = landmarks[j];
    trackingCtx.beginPath();
    trackingCtx.moveTo(p1.x * w, p1.y * h);
    trackingCtx.lineTo(p2.x * w, p2.y * h);
    trackingCtx.stroke();
  });

  landmarks.forEach((pt, idx) => {
    trackingCtx.beginPath();
    trackingCtx.arc(pt.x * w, pt.y * h, idx === 4 || idx === 8 ? 5 : 3, 0, Math.PI * 2);
    trackingCtx.fillStyle = idx === 4 || idx === 8 ? '#f43f5e' : '#facc15';
    trackingCtx.fill();
  });
}

function processHandGestures(landmarks) {
  const thumb = landmarks[4];
  const index = landmarks[8];
  const middle = landmarks[12];
  const ring = landmarks[16];
  const wrist = landmarks[0];

  appState.handPos.x = 1.0 - index.x; // Mirrored
  appState.handPos.y = index.y;

  const pinchDist = Math.hypot(thumb.x - index.x, thumb.y - index.y);
  const isPinch = pinchDist < 0.055;

  const fistDist = Math.hypot(middle.x - wrist.x, middle.y - wrist.y);
  const isFist = fistDist < 0.28 && Math.hypot(index.x - wrist.x, index.y - wrist.y) < 0.32;

  const isPeace = (index.y < landmarks[6].y) && (middle.y < landmarks[10].y) && (ring.y > landmarks[14].y);

  if (virtualReticle) {
    virtualReticle.style.display = 'block';
    virtualReticle.style.left = `${appState.handPos.x * window.innerWidth}px`;
    virtualReticle.style.top = `${appState.handPos.y * window.innerHeight}px`;
    virtualReticle.className = isPinch ? 'pinching' : '';
  }

  if (isPinch) {
    if (!appState.isPinching) playLabSound('chime');
    appState.isPinching = true;
    handlePinchInteraction(appState.handPos.x);
  } else {
    appState.isPinching = false;
  }

  if (isFist && orbitControls) {
    orbitControls.autoRotate = true;
    orbitControls.autoRotateSpeed = (appState.handPos.x - 0.5) * 8.0;
  } else if (orbitControls) {
    orbitControls.autoRotate = false;
  }

  if (isPeace && appState.pinchCooldown <= 0) {
    appState.paused = !appState.paused;
    appState.pinchCooldown = 45;
    playLabSound('pulse');
  }
  if (appState.pinchCooldown > 0) appState.pinchCooldown--;
}

function handlePinchInteraction(normX) {
  if (appState.station === 'photoelectric') {
    const slider = document.getElementById('pe-wavelength');
    if (slider) {
      slider.value = Math.round(150 + normX * 550);
      slider.dispatchEvent(new Event('input'));
    }
  } else if (appState.station === 'compton') {
    const slider = document.getElementById('comp-theta');
    if (slider) {
      slider.value = Math.round(normX * 180);
      slider.dispatchEvent(new Event('input'));
    }
  } else if (appState.station === 'diffraction') {
    const slider = document.getElementById('diff-voltage');
    if (slider) {
      slider.value = Math.round(15 + normX * 185);
      slider.dispatchEvent(new Event('input'));
    }
  } else if (appState.station === 'relativity') {
    const slider = document.getElementById('rel-beta');
    if (slider) {
      slider.value = parseFloat((normX * 0.99).toFixed(2));
      slider.dispatchEvent(new Event('input'));
    }
  }
}

function updateSimulatedHand(t) {
  if (!appState.simHandActive) return;
  const simX = 0.5 + Math.sin(t * 1.8) * 0.35;
  const simY = 0.5 + Math.cos(t * 2.2) * 0.25;
  const simPinch = Math.sin(t * 3.5) > 0.6;

  appState.handPos.x = simX;
  appState.handPos.y = simY;

  if (virtualReticle) {
    virtualReticle.style.display = 'block';
    virtualReticle.style.left = `${simX * window.innerWidth}px`;
    virtualReticle.style.top = `${simY * window.innerHeight}px`;
    virtualReticle.className = simPinch ? 'pinching' : '';
  }

  if (simPinch) {
    handlePinchInteraction(simX);
  }
}
