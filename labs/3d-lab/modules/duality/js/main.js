import { Simulation } from './simulation.js';

// Setup Physics & Simulation
const physics = new DualityPhysics();
const sim = new Simulation('canvas-container', physics);

// UI Elements
const btnParticle = document.getElementById('btn-particle');
const btnWave = document.getElementById('btn-wave');
const sliderD = document.getElementById('slit-d');
const sliderW = document.getElementById('wavelength');

// Chart init
const ctx = document.getElementById('intensityGraph').getContext('2d');
const intensityChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Intensity Distribution',
            data: [],
            borderColor: '#4facfe',
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            backgroundColor: 'rgba(79, 172, 254, 0.2)'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: { display: false },
            y: { display: false }
        },
        plugins: { legend: { display: false } },
        animation: { duration: 0 }
    }
});

const updateMode = (mode) => {
    physics.setMode(mode);
    if (mode === 'particle') {
        btnParticle.classList.add('active');
        btnWave.classList.remove('active');
        physics.mode = 'particle';
    } else {
        btnParticle.classList.remove('active');
        btnWave.classList.add('active');
        physics.mode = 'wave';
    }
    sim.clearHits();
    updateGraph();
};

const updateParams = () => {
    physics.slitDistance = parseInt(sliderD.value) * 1e-6;
    physics.setWavelength(parseInt(sliderW.value));

    // Vis update?
    // Doing full re-create apparatus is heavy, maybe just move meshes?
    // For prototype, let's just clear and see if it looks okay roughly, 
    // or ideally update sim geometry. 
    // Sim.visScale affects it. 
    // Let's implement simple update in sim if possible, or just graph first.
    updateGraph();
};

const updateGraph = () => {
    // Plot Intensity(x) from -0.5m to 0.5m on screen
    const data = [];
    const labels = [];
    const points = 100;
    const width = 1.0; // meters on physics screen

    for (let i = 0; i <= points; i++) {
        const x = (i / points) * width - (width / 2);
        labels.push(x.toFixed(2));
        data.push(physics.getIntensity(x));
    }

    intensityChart.data.labels = labels;
    intensityChart.data.datasets[0].data = data;

    // Update color based on wavelength
    const colorInt = physics.getColorHex(physics.wavelength * 1e9);
    const hex = '#' + colorInt.toString(16).padStart(6, '0');
    intensityChart.data.datasets[0].borderColor = hex;
    intensityChart.data.datasets[0].backgroundColor = hex + '33'; // 20% opacity using hex? No, just keep simple

    intensityChart.update();
};

// Listeners
btnParticle.addEventListener('click', () => updateMode('particle'));
btnWave.addEventListener('click', () => updateMode('wave'));
sliderD.addEventListener('input', updateParams);
sliderW.addEventListener('input', updateParams);

// Init
updateParams();
updateMode('particle'); // Start with particle
