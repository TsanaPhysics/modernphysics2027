/**
 * Physics Constants and Calculations for Cosmology (Universe Expansion)
 */

const CONSTANTS = {
    H0: 70, // Hubble constant (km/s/Mpc) - approximate
    c: 300000 // Speed of light (km/s)
};

class CosmoPhysics {
    constructor() {
        this.time = 0; // Billion Years from Big Bang? Or just a scaler.
        this.scaleFactor = 1.0; // a(t)
    }

    setTime(t) {
        this.time = t;
        // Simple model: a(t) proportional to t (ignoring dark energy acceleration for simplicity, or maybe adding it?)
        // Let's say t goes from 0 to 2 (Present = 1)
        this.scaleFactor = 0.1 + (t * 0.9); // Starts small, grows
    }

    // Hubble's Law: v = H0 * d
    // Redshift z = v / c
    getRedshift(distanceMpc) {
        const v = CONSTANTS.H0 * distanceMpc;
        return v / CONSTANTS.c;
    }

    // Color shift based on redshift z
    // z = 0 -> Normal color
    // z > 0 -> Redder
    getRedshiftedColor(baseColorHex, z) {
        // Simple approximations
        // Convert hex to rgb
        let r = (baseColorHex >> 16) & 255;
        let g = (baseColorHex >> 8) & 255;
        let b = baseColorHex & 255;

        // Redshift effect: reduce G and B, preserve or boost R
        // This is a visual trick, not accurate spectral shift
        const factor = 1 / (1 + z); // Wavelength increases, frequency decreases

        // Let's just linearly interpolate towards RED (255, 0, 0) based on z?
        // Or fade G and B
        g *= factor;
        b *= factor;

        r = Math.min(255, r * (1 + z * 0.2)); // Slight boost to red ch

        return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
    }
}
