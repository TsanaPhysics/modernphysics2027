import { Simulation } from './simulation.js';

// Setup Physics & Simulation
const physics = new HydrogenPhysics(); // Default: 3 -> 2
const sim = new Simulation('canvas-container', physics);

// UI Elements
const n1Select = document.getElementById('n1-select'); // Initial
const n2Select = document.getElementById('n2-select'); // Final (Destination)
const jumpBtn = document.getElementById('jump-btn');
const infoDisplay = document.getElementById('info-display');

const updateCalculation = () => {
    // Determine direction
    // For "Emission", we typically go High -> Low
    // But UI allows any jump
    const n_i = parseInt(n1Select.value);
    const n_f = parseInt(n2Select.value);

    physics.setOrbits(n_i, n_f);

    // Update Simulation state immediately? No, wait for jump.
    // Ensure electron is at n_i before jumping? 
    // Ideally, the simulation tracks "Current Orbit". 
    // Let's simplify: User sets "Current Orbit" (Start) and "Target" (End).

    sim.updateElectronPosition(n_i); // Snap to start
};

const performJump = () => {
    const n_i = parseInt(n1Select.value);
    const n_f = parseInt(n2Select.value);

    if (n_i === n_f) return;

    physics.setOrbits(n_i, n_f);
    sim.triggerTransition();

    // Stats
    const wavelength = physics.getWavelength();
    const nm = (wavelength * 1e9).toFixed(1);
    const energy = physics.getEnergyDifference().toFixed(2);
    const series = physics.getSeriesName();
    const type = n_i > n_f ? "Emission" : "Absorption";

    let colorHex = "#ffffff";
    if (type === "Emission") {
        colorHex = '#' + physics.getColorFromWavelength(wavelength).toString(16).padStart(6, '0');
    }

    infoDisplay.innerHTML = `
        <div style="margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 10px;">
            <p><span style="color:${colorHex}">●</span> <strong>${type}</strong> (${series})</p>
            <p>ความยาวคลื่น: <span style="color:${colorHex}">$\\lambda = ${nm}\\text{ nm}$</span></p>
            <p>ผลต่างพลังงาน: <span>$\\Delta E = ${energy}\\text{ eV}$</span></p>
        </div>
    `;

    if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([infoDisplay]);
    }
};

// Listeners
n1Select.addEventListener('change', updateCalculation);
// n2Select.addEventListener('change', updateCalculation);
jumpBtn.addEventListener('click', performJump);

// Init
updateCalculation();
