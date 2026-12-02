import { Simulation } from './simulation.js';

// Setup Physics & Simulation
const physics = new NuclearPhysics();
const sim = new Simulation('canvas-container', physics);

// UI Elements
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const hlSlider = document.getElementById('hl-slider');
const hlDisplay = document.getElementById('hl-display');
const countDisplay = document.getElementById('count-display');
const timeDisplay = document.getElementById('time-display');

// Chart
const ctx = document.getElementById('decayGraph').getContext('2d');
Chart.defaults.color = '#a0a0a0';
const chart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Remaining Nuclei',
            data: [],
            borderColor: '#10b981',
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            backgroundColor: 'rgba(16, 185, 129, 0.2)'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: { title: { display: true, text: 'Time (s)' }, min: 0 },
            y: { title: { display: true, text: 'Count' }, min: 0, max: 100 }
        },
        animation: { duration: 0 }
    }
});

let lastTime = 0;

const updateLoop = (timestamp) => {
    if (!lastTime) lastTime = timestamp;
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    if (sim.isRunning && physics.remainingNuclei > 0) {
        physics.timeElapsed += dt;

        // Probabilistic Decay for each undecayed nucleus
        const p = physics.getDecayProbability(dt);

        sim.nucleiMeshes.forEach((mesh, index) => {
            if (!mesh.userData.decayed) {
                if (Math.random() < p) {
                    sim.decayNucleus(index);
                    physics.remainingNuclei--;
                }
            }
        });

        // Update Graph (throttle?)
        if (Math.floor(physics.timeElapsed * 10) % 5 === 0) { // Every 0.5s approx
            chart.data.labels.push(physics.timeElapsed.toFixed(1));
            chart.data.datasets[0].data.push(physics.remainingNuclei);
            chart.update('none'); // Perf opt
        }
    }

    // UI
    countDisplay.textContent = physics.remainingNuclei;
    timeDisplay.textContent = `${physics.timeElapsed.toFixed(1)} s`;

    requestAnimationFrame(updateLoop);
};

startBtn.addEventListener('click', () => {
    if (!sim.isRunning) {
        if (physics.remainingNuclei === 0) reset();
        sim.start();
        startBtn.textContent = 'Running...';
        startBtn.disabled = true;
    }
});

const reset = () => {
    sim.reset();
    physics.reset();
    chart.data.labels = [];
    chart.data.datasets[0].data = [];
    chart.update();
    startBtn.textContent = 'Start Decay';
    startBtn.disabled = false;
};

resetBtn.addEventListener('click', reset);

hlSlider.addEventListener('input', () => {
    const hl = parseFloat(hlSlider.value);
    physics.setHalfLife(hl);
    hlDisplay.textContent = `${hl} s`;
});

// Start loop
requestAnimationFrame(updateLoop);
