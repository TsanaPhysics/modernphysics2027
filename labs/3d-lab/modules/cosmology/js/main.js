import { Simulation } from './simulation.js';

// Setup Physics & Simulation
const physics = new CosmoPhysics();
const sim = new Simulation('canvas-container', physics);

// UI Elements
const timeSlider = document.getElementById('time-slider');
const scaleDisplay = document.getElementById('scale-display');
const ageDisplay = document.getElementById('age-display');

const update = () => {
    const t = parseFloat(timeSlider.value);
    // t from 0 to 1 scaling factor input

    physics.setTime(t);

    // UI
    scaleDisplay.textContent = `a(t) = ${physics.scaleFactor.toFixed(2)}`;

    // Assume t=1 is Today (13.8 BYA)
    // t varies 0 to 1 -> 0 to 13.8 BY
    const age = t * 13.8;
    ageDisplay.textContent = `${age.toFixed(1)} Billion Years`;
};

timeSlider.addEventListener('input', update);

// Auto-play on load?
let playing = true;
let tVal = 0.5;
const autoPlay = () => {
    if (!playing) return;
    tVal += 0.002;
    if (tVal > 2.0) tVal = 0.1; // Loop
    timeSlider.value = tVal;
    update();
    requestAnimationFrame(autoPlay);
};

// Interact to stop autoplay
timeSlider.addEventListener('mousedown', () => playing = false);

// Init
update();
// autoPlay(); // Optional
