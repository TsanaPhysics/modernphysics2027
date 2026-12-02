/**
 * Physics Constants and Calculations for Hydrogen Spectrum (Bohr Model)
 */

const CONSTANTS = {
    R_H: 1.097373e7, // Rydberg constant in m^-1
    c: 299792458,    // Speed of light in m/s
    h: 4.135667696e-15, // eV*s
    E_ground: -13.6, // Energy of ground state in eV
};

class HydrogenPhysics {
    constructor() {
        this.initialOrbit = 3;
        this.finalOrbit = 2;
    }

    setOrbits(n_initial, n_final) {
        this.initialOrbit = parseInt(n_initial);
        this.finalOrbit = parseInt(n_final);
    }

    // Energy of level n: E_n = -13.6 / n^2 (eV)
    getEnergyLevel(n) {
        return CONSTANTS.E_ground / (n * n);
    }

    // Energy difference: Delta E = E_initial - E_final
    getEnergyDifference() {
        return Math.abs(this.getEnergyLevel(this.initialOrbit) - this.getEnergyLevel(this.finalOrbit));
    }

    // Wavelength: 1/lambda = R_H * |1/n_f^2 - 1/n_i^2|
    getWavelength() {
        if (this.initialOrbit === this.finalOrbit) return 0;

        const term = Math.abs((1 / (this.finalOrbit ** 2)) - (1 / (this.initialOrbit ** 2)));
        const invLambda = CONSTANTS.R_H * term;
        return 1 / invLambda; // meters
    }

    // Helper to determine Series name
    getSeriesName() {
        const lower = Math.min(this.initialOrbit, this.finalOrbit);
        if (lower === 1) return 'Lyman (UV)';
        if (lower === 2) return 'Balmer (Visible)';
        if (lower === 3) return 'Paschen (IR)';
        if (lower === 4) return 'Brackett (IR)';
        if (lower === 5) return 'Pfund (IR)';
        return 'Unknown';
    }

    getColorFromWavelength(lambdaMeters) {
        const nm = lambdaMeters * 1e9;
        // Visible range: 380 - 750 nm
        if (nm < 380) return 0x8A2BE2; // UV - Violet/Purple representation
        if (nm > 750) return 0x8B0000; // IR - Dark Red representation

        // Simple approximate mapping
        let r, g, b;
        if (nm >= 380 && nm < 440) { r = -(nm - 440) / (440 - 380); g = 0; b = 1; }
        else if (nm >= 440 && nm < 490) { r = 0; g = (nm - 440) / (490 - 440); b = 1; }
        else if (nm >= 490 && nm < 510) { r = 0; g = 1; b = -(nm - 510) / (510 - 490); }
        else if (nm >= 510 && nm < 580) { r = (nm - 510) / (580 - 510); g = 1; b = 0; }
        else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / (645 - 580); b = 0; }
        else if (nm >= 645 && nm <= 750) { r = 1; g = 0; b = 0; }
        else { return 0xffffff; }

        // Intensity falloff near edges
        // Ignored for simple viz

        // Convert to Hex
        const toHex = (c) => {
            const hex = Math.round(c * 255).toString(16);
            return hex.length == 1 ? "0" + hex : hex;
        };

        return parseInt(`0x${toHex(r)}${toHex(g)}${toHex(b)}`);
    }
}
