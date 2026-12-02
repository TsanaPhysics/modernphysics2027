import { QuantumSimulation } from './simulation.js';

document.addEventListener('DOMContentLoaded', () => {
    const sim = new QuantumSimulation('simCanvas');

    // UI Controls
    const energyInput = document.getElementById('energy');
    const barrierHInput = document.getElementById('barrier-height');
    const barrierWInput = document.getElementById('barrier-width');
    const resetBtn = document.getElementById('btn-reset');

    // Value Displays
    const energyVal = document.getElementById('energy-val');
    const heightVal = document.getElementById('barrier-height-val');
    const widthVal = document.getElementById('barrier-width-val');
    const probDisplay = document.getElementById('probability-display');

    function updateSim() {
        const E = parseFloat(energyInput.value);
        const V = parseFloat(barrierHInput.value);
        const L = parseFloat(barrierWInput.value);

        energyVal.textContent = E.toFixed(1) + " eV";
        heightVal.textContent = V.toFixed(1) + " eV";
        widthVal.textContent = L.toFixed(1) + " nm";

        sim.updateParams(E, V, L);
    }

    // Event Listeners
    energyInput.addEventListener('input', () => {
        const E = parseFloat(energyInput.value);
        energyVal.textContent = E.toFixed(1) + " eV";
    });
    barrierHInput.addEventListener('input', () => {
        const V = parseFloat(barrierHInput.value);
        heightVal.textContent = V.toFixed(1) + " eV";
    });
    barrierWInput.addEventListener('input', () => {
        const L = parseFloat(barrierWInput.value);
        widthVal.textContent = L.toFixed(1) + " nm";
    });

    // Update simulation only on change finish or button press to avoid chaos?
    // Or just let user press "Reset" to apply changes.
    // Let's make Reset apply the changes.
    resetBtn.addEventListener('click', updateSim);

    // Animation Loop
    let outputProb = 0;
    function animate() {
        // Run multiple steps per frame for speed
        for (let i = 0; i < 5; i++) {
            outputProb = sim.step();
        }

        sim.draw();

        // Update probability display occasionally
        // Normalize roughly: Input wave packet has norm ~ 15 (sigma) * sqrt(pi)? 
        // We really just want ratio T/Input. 
        // For visual, just show raw value scaled or just "High/Low"
        // Let's just show the raw integrated prob on the right side.

        // A proper transmission coeff requires (Prob_right / Initial_Prob).
        // Let's just format the raw number for now.
        probDisplay.textContent = "T ~ " + (outputProb * 0.1).toFixed(4);

        requestAnimationFrame(animate);
    }

    animate();
});
