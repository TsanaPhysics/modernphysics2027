import { Simulation } from './simulation.js';

// Initialize Chart.js
const ctx = document.getElementById('energyGraph').getContext('2d');
Chart.defaults.color = '#a0a0a0';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

const energyChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [], // Frequency range
        datasets: [{
            label: 'Kinetic Energy (eV)',
            data: [],
            borderColor: '#4facfe',
            backgroundColor: 'rgba(79, 172, 254, 0.2)',
            tension: 0.4,
            fill: true
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        element: { point: { radius: 0 } },
        scales: {
            x: {
                title: { display: true, text: 'Frequency (Hz)' },
                ticks: { callback: function (val, index) { return val.toExponential(1); } }
            },
            y: {
                title: { display: true, text: 'Energy (eV)' },
                min: 0,
                max: 10
            }
        },
        animation: { duration: 0 } // Performance
    }
});

// Setup Physics & Simulation
const physics = new PhotoelectricPhysics();
const sim = new Simulation('canvas-container', physics);

// UI Elements
const freqSlider = document.getElementById('freq-slider');
const freqDisplay = document.getElementById('freq-display');
const intSlider = document.getElementById('intensity-slider');
const intDisplay = document.getElementById('intensity-display');
const metalBtns = document.querySelectorAll('.metal-btn');

const updateUI = () => {
    // Frequency
    const fVal = parseFloat(freqSlider.value);
    const fExp = fVal * 1.0e14; // Slider 1-15 -> 1e14 - 15e14
    physics.lightFrequency = fExp;
    freqDisplay.textContent = `${(fVal).toFixed(1)} x 10¹⁴ Hz`;

    // Intensity
    const iVal = parseInt(intSlider.value);
    physics.lightIntensity = iVal;
    intDisplay.textContent = `${iVal}%`;

    // Physics Check
    const kMax = physics.getMaxKineticEnergy();
    // Update chart point (current operating point)
    // For simplicity, we redraw the theoretical line for current metal
    updateChart(physics.currentMetal.workFunction);

    sim.updateMaterial();
};

const updateChart = (workFunction) => {
    // Generate data points for curve K = hf - W
    // Range 0 to 15e14
    const labels = [];
    const data = [];

    for (let f = 0; f <= 15; f += 0.5) {
        const freq = f * 1.0e14;
        labels.push(freq);
        const E = (CONSTANTS.h * freq) - workFunction;
        data.push(Math.max(0, E));
    }

    energyChart.data.labels = labels;
    energyChart.data.datasets[0].data = data;
    energyChart.update();
};

// Event Listeners
freqSlider.addEventListener('input', updateUI);
intSlider.addEventListener('input', updateUI);

metalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Active State
        metalBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        // Physics Update
        const metalKey = e.target.dataset.metal;
        physics.setMetal(metalKey);
        updateUI();
    });
});

// Init
updateUI();
