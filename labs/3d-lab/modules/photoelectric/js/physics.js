/**
 * Physics Constants and Calculations for Photoelectric Effect
 */

const CONSTANTS = {
    h: 4.135667696e-15, // Planck's constant in eV*s
    c: 299792458,       // Speed of light in m/s
    e: 1.60217663e-19,  // Elementary charge in C
    mass_e_kg: 9.10938356e-31, // Mass of electron in kg
    mass_e_eV: 510998, // Mass of electron in eV/c^2 (approx)
};

// Metal Work Functions (eV)
const METALS = {
    sodium: { name: 'Sodium', workFunction: 2.36, color: 0xe0c068 },
    zinc: { name: 'Zinc', workFunction: 4.3, color: 0xa0a0a0 },
    copper: { name: 'Copper', workFunction: 4.7, color: 0xb87333 },
    platinum: { name: 'Platinum', workFunction: 6.35, color: 0xd5d5d5 },
    calcium: { name: 'Calcium', workFunction: 2.87, color: 0xc0c0c0 }
};

class PhotoelectricPhysics {
    constructor() {
        this.currentMetal = METALS.sodium;
        this.lightFrequency = 1.0e15; // Hz (Default)
        this.lightIntensity = 50; // %
    }

    setMetal(metalKey) {
        if (METALS[metalKey]) {
            this.currentMetal = METALS[metalKey];
        }
    }

    // E = hf (Result in eV)
    getPhotonEnergy() {
        return CONSTANTS.h * this.lightFrequency;
    }

    // K_max = hf - Phi (Result in eV)
    getMaxKineticEnergy() {
        const energy = this.getPhotonEnergy();
        const kMax = energy - this.currentMetal.workFunction;
        return Math.max(0, kMax); // Cannot be negative
    }

    getKineticEnergy() {
        return this.getMaxKineticEnergy();
    }

    // Velocity in m/s from Kinetic Energy (eV)
    // K = 0.5 * m * v^2  => v = sqrt(2K/m)
    // Note: K in Joules for this calc
    getElectronVelocity() {
        const kEv = this.getMaxKineticEnergy();
        if (kEv <= 0) return 0;
        
        const kJoules = kEv * CONSTANTS.e;
        const v = Math.sqrt((2 * kJoules) / CONSTANTS.mass_e_kg);
        return v;
    }

    getEmissionRate() {
        // Simplified: Rate proportional to Intensity if frequency > threshold
        if (this.getMaxKineticEnergy() <= 0) return 0;
        return this.lightIntensity * 0.5; // Arbitrary scaler for simulation
    }

    // Helper to get color from frequency (approximate)
    // Frequency range visually: ~400THz (Red) to ~800THz (Violet) -> UV
    wavelengthFromFrequency(f) {
        return CONSTANTS.c / f; // meters
    }
}
