/**
 * Physics Constants and Calculations for Double Slit Experiment
 */

class DualityPhysics {
    constructor() {
        this.wavelength = 500e-9; // 500 nm (Green)
        this.slitDistance = 20e-6; // 20 micrometers
        this.slitWidth = 5e-6;     // 5 micrometers
        this.distanceToScreen = 1.0; // 1 meter
        this.mode = 'wave'; // 'wave' or 'particle'
    }

    setMode(mode) {
        this.mode = mode;
    }

    setWavelength(nm) {
        this.wavelength = nm * 1e-9;
    }

    // Calculate normalized intensity at position x on screen
    // I = I0 * (cos(beta))^2 * (sinc(alpha))^2
    // beta = (pi * d * sin(theta)) / lambda
    // alpha = (pi * a * sin(theta)) / lambda
    // theta approx x / L
    getIntensity(x) {
        const theta = Math.atan(x / this.distanceToScreen);
        const sinTheta = Math.sin(theta);

        // Interference term (Double slit)
        const beta = (Math.PI * this.slitDistance * sinTheta) / this.wavelength;
        const interference = Math.cos(beta) ** 2;

        // Diffraction term (Single slit envelope)
        const alpha = (Math.PI * this.slitWidth * sinTheta) / this.wavelength;
        let diffraction = 1;
        if (Math.abs(alpha) > 1e-9) {
            diffraction = (Math.sin(alpha) / alpha) ** 2;
        }

        if (this.mode === 'particle') {
            // For pure classical particles, we just get two piles
            // Modeled roughly as two Gaussians centered at projection of slits?
            // Or construct "Particle" simulation logic purely?
            // Let's return a "probability" based on constructive interference if strictly "Quantum Particle"
            // But if "Classical Particle" mode, it should be just two Gaussian peaks.
            // Let's assume the user wants to see the DIFFERENCE.
            // Classical Particle:
            const center1 = -this.slitDistance * 1000; // scaling for visualization? No, keep metric
            // Actually, projection of slit centers onto screen is ... slitDistance apart approx

            // Simplification for Classical Particle visual:
            // Two gaussians at x = -d/2 and x = +d/2 (approx for L >> d)
            const sigma = this.slitWidth; // Spread related to slit width
            const g1 = Math.exp(-((x - (-this.slitDistance / 2)) ** 2) / (2 * sigma ** 2));
            const g2 = Math.exp(-((x - (this.slitDistance / 2)) ** 2) / (2 * sigma ** 2));
            return (g1 + g2);
        }

        // Quantum/Wave Mode
        return interference * diffraction;
    }

    getColorHex(nm) {
        // Same helper as Hydrogen (could extract to shared util)
        if (nm < 380) return 0x330033;
        if (nm > 750) return 0x330000;
        let r, g, b;
        if (nm >= 380 && nm < 440) { r = -(nm - 440) / (60); g = 0; b = 1; }
        else if (nm >= 440 && nm < 490) { r = 0; g = (nm - 440) / (50); b = 1; }
        else if (nm >= 490 && nm < 510) { r = 0; g = 1; b = -(nm - 510) / (20); }
        else if (nm >= 510 && nm < 580) { r = (nm - 510) / (70); g = 1; b = 0; }
        else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / (65); b = 0; }
        else if (nm >= 645 && nm <= 750) { r = 1; g = 0; b = 0; }
        return (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(b * 255);
    }
}
