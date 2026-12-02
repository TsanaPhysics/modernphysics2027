/**
 * Physics Constants and Calculations for Black Body Radiation
 */

const CONSTANTS = {
    h: 6.62607015e-34,  // Planck's constant (J*s)
    c: 299792458,       // Speed of light (m/s)
    k: 1.380649e-23,    // Boltzmann constant (J/K)
    sigma: 5.670374e-8  // Stefan-Boltzmann constant (W/m^2/K^4)
};

class BlackBodyPhysics {
    constructor() {
        this.temperature = 5000; // Kelvin
    }

    setTemperature(t) {
        this.temperature = t;
    }

    // Planck's Law: B(lambda, T)
    // Returns Spectral Radiance in W / sr / m^3
    getSpectralRadiance(wavelength) {
        const lam = wavelength;
        const T = this.temperature;

        const term1 = (2 * CONSTANTS.h * CONSTANTS.c ** 2) / (lam ** 5);
        const term2 = Math.exp((CONSTANTS.h * CONSTANTS.c) / (lam * CONSTANTS.k * T)) - 1;

        return term1 / term2;
    }

    // Wien's Displacement Law: lambda_max = b / T
    getPeakWavelength() {
        const b = 2.8977719e-3; // m*K
        return b / this.temperature;
    }

    // Stefan-Boltzmann Law: Power = sigma * T^4 (per area)
    getTotalPower() {
        return CONSTANTS.sigma * (this.temperature ** 4);
    }

    // Approximate Color from Temperature (Kelvin)
    // Algorithm based on Tanner Helland's work
    getColorFromTemperature() {
        let temp = this.temperature / 100;
        let r, g, b;

        if (temp <= 66) {
            r = 255;
            g = temp;
            g = 99.4708025861 * Math.log(g) - 161.1195681661;

            if (temp <= 19) {
                b = 0;
            } else {
                b = temp - 10;
                b = 138.5177312231 * Math.log(b) - 305.0447927307;
            }
        } else {
            r = temp - 60;
            r = 329.698727446 * Math.pow(r, -0.1332047592);

            g = temp - 60;
            g = 288.1221695283 * Math.pow(g, -0.0755148492);

            b = 255;
        }

        const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
        return (clamp(r) << 16) | (clamp(g) << 8) | clamp(b);
    }
}
