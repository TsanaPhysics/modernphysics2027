import { Simulation } from './simulation.js';

// Setup Physics & Simulation
const physics = new RelativityPhysics();
const sim = new Simulation('canvas-container', physics);

// UI Elements
const velSlider = document.getElementById('vel-slider');
const velDisplay = document.getElementById('vel-display');
const gammaDisplay = document.getElementById('gamma-display');
const timeStat = document.getElementById('time-stat');
const timeMov = document.getElementById('time-mov');

const update = () => {
    const v = parseFloat(velSlider.value);
    physics.setVelocity(v);

    // UI Updates
    velDisplay.textContent = `${(v).toFixed(3)}c`;
    gammaDisplay.textContent = `γ = ${physics.getGamma().toFixed(3)}`;
};

const updateLoop = () => {
    requestAnimationFrame(updateLoop);
    // Update clocks
    // Format: MM:SS.ms
    const formatTime = (t) => {
        const totalSec = Math.floor(t);
        const ms = Math.floor((t - totalSec) * 100);
        return `${totalSec.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
    };

    timeStat.textContent = formatTime(physics.stationaryTime);
    timeMov.textContent = formatTime(physics.movingTime);
};

velSlider.addEventListener('input', update);

// Init
update();
updateLoop();
