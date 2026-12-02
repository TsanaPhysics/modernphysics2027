/**
 * Physics Constants and Calculations for Special Relativity (Time Dilation)
 */

const CONSTANTS = {
    c: 299792458 // Speed of light in m/s
};

class RelativityPhysics {
    constructor() {
        this.velocityPercent = 0.5; // v/c
        this.stationaryTime = 0;
        this.movingTime = 0;
    }

    setVelocity(percentage) {
        this.velocityPercent = Math.max(0, Math.min(0.999, percentage));
    }

    getGamma() {
        // gamma = 1 / sqrt(1 - v^2/c^2)
        // Since velocityPercent = v/c
        const betaSq = this.velocityPercent ** 2;
        return 1 / Math.sqrt(1 - betaSq);
    }

    updateTime(deltaTime) {
        // Input deltaTime is "Proper Time" for the stationary observer?
        // Let's assume the simulation loop runs in "Stationary Observer Time" (Earth Time)
        this.stationaryTime += deltaTime;

        // Moving clock ticks slower: dtau = dt / gamma
        const gamma = this.getGamma();
        this.movingTime += deltaTime / gamma;
    }

    reset() {
        this.stationaryTime = 0;
        this.movingTime = 0;
    }

    getVelocity() {
        return this.velocityPercent * CONSTANTS.c;
    }

    // Length Contraction: L = L0 / gamma
    getContractionFactor() {
        return 1 / this.getGamma();
    }
}
