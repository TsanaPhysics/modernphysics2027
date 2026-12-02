import { Simulation } from './simulation.js';

// Setup Physics & Simulation
const physics = new BlackBodyPhysics();
const sim = new Simulation('canvas-container', physics);

// UI Elements
const tempSlider = document.getElementById('temp-slider');
const tempDisplay = document.getElementById('temp-display');
const peakDisplay = document.getElementById('peak-display');

// Chart init
const ctx = document.getElementById('spectrumGraph').getContext('2d');
Chart.defaults.color = '#a0a0a0';
Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';

const spectrumChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Spectral Radiance',
            data: [],
            borderColor: '#ffaa00',
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            backgroundColor: 'rgba(255, 170, 0, 0.2)'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            x: {
                title: { display: true, text: 'Wavelength (nm)' },
                min: 0,
                max: 3000
            },
            y: {
                display: false, // Magnitude varies too much 
                title: { display: true, text: 'Intensity' }
            }
        },
        animation: { duration: 0 }
    }
});

const update = () => {
    const T = parseInt(tempSlider.value);
    physics.setTemperature(T);

    // UI
    tempDisplay.textContent = `${T} K`;
    const peakL = physics.getPeakWavelength();
    peakDisplay.textContent = `${(peakL * 1e9).toFixed(0)} nm`;

    // Sim
    sim.updateAppearance();

    // Graph
    // Plot from 100nm to 3000nm
    const labels = [];
    const data = [];
    for (let lam = 100; lam <= 3000; lam += 50) {
        labels.push(lam);
        const radiance = physics.getSpectralRadiance(lam * 1e-9);
        data.push(radiance);
    }

    spectrumChart.data.labels = labels;
    spectrumChart.data.datasets[0].data = data;

    // Update chart color to match body color
    const hex = '#' + sim.mat.color.getHexString();
    spectrumChart.data.datasets[0].borderColor = hex;
    spectrumChart.data.datasets[0].backgroundColor = hex + '33';

    spectrumChart.update();
};

tempSlider.addEventListener('input', update);

// Preset Buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        tempSlider.value = e.target.dataset.temp;
        update();
    });
});

// Init
update();
