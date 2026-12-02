/**
 * Quantum & Relativistic Physical Constants
 * Standardized to CODATA recommended values
 * Modern Physics 2027 Architecture
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.PhysicsConstants = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const CONSTANTS = Object.freeze({
        // Speed of light in vacuum (m/s)
        C: 299792458,
        
        // Planck's constant (J·s)
        H: 6.62607015e-34,
        
        // Reduced Planck's constant / Dirac constant (J·s)
        HBAR: 1.054571817e-34,
        
        // Elementary charge (C)
        E: 1.602176634e-19,
        
        // Electron rest mass (kg)
        M_ELECTRON: 9.1093837015e-31,
        
        // Proton rest mass (kg)
        M_PROTON: 1.67262192369e-27,
        
        // Neutron rest mass (kg)
        M_NEUTRON: 1.67492749804e-27,
        
        // Boltzmann constant (J/K)
        K_B: 1.380649e-23,
        
        // Gravitational constant (m^3·kg^-1·s^-2)
        G: 6.67430e-11,
        
        // Vacuum permittivity (F/m)
        EPSILON_0: 8.8541878128e-12,
        
        // Vacuum permeability (N/A^2)
        MU_0: 1.25663706212e-6,
        
        // Rydberg constant (m^-1)
        R_INF: 10973731.568160,
        
        // Bohr radius (m)
        A_0: 5.29177210903e-11,
        
        // Fine-structure constant (dimensionless)
        ALPHA: 7.2973525693e-3,
        
        // Conversions
        EV_TO_JOULE: 1.602176634e-19,
        JOULE_TO_EV: 1 / 1.602176634e-19,
        
        // Photometry helper: Convert wavelength (nm) to RGB string
        wavelengthToRGB: function (wavelengthNm) {
            let r = 0, g = 0, b = 0, alpha = 1;
            const w = Number(wavelengthNm);

            if (w >= 380 && w < 440) {
                r = -(w - 440) / (440 - 380);
                g = 0;
                b = 1;
            } else if (w >= 440 && w < 490) {
                r = 0;
                g = (w - 440) / (490 - 440);
                b = 1;
            } else if (w >= 490 && w < 510) {
                r = 0;
                g = 1;
                b = -(w - 510) / (510 - 490);
            } else if (w >= 510 && w < 580) {
                r = (w - 510) / (580 - 510);
                g = 1;
                b = 0;
            } else if (w >= 580 && w < 645) {
                r = 1;
                g = -(w - 645) / (645 - 580);
                b = 0;
            } else if (w >= 645 && w <= 780) {
                r = 1;
                g = 0;
                b = 0;
            } else if (w < 380) { // Ultraviolet
                return 'rgb(147, 51, 234)';
            } else { // Infrared
                return 'rgb(185, 28, 28)';
            }

            // Falloff at limits of human vision
            if (w >= 380 && w < 420) {
                alpha = 0.3 + 0.7 * (w - 380) / (420 - 380);
            } else if (w >= 700 && w <= 780) {
                alpha = 0.3 + 0.7 * (780 - w) / (780 - 700);
            }

            return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha.toFixed(2)})`;
        },

        // Energy to Frequency: f = E / h
        energyToFrequency: function (energyJoules) {
            return energyJoules / this.H;
        },

        // Wavelength to Energy in eV: E(eV) = (h * c) / (lambda * e)
        wavelengthNmToEV: function (wavelengthNm) {
            const lambdaM = wavelengthNm * 1e-9;
            return (this.H * this.C) / (lambdaM * this.EV_TO_JOULE);
        },

        // Lorentz Factor: gamma = 1 / sqrt(1 - v^2/c^2)
        lorentzGamma: function (v_over_c) {
            const beta = Math.min(Math.max(v_over_c, 0), 0.999999);
            return 1 / Math.sqrt(1 - beta * beta);
        }
    });

    return CONSTANTS;
}));

