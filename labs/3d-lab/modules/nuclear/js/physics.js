/**
 * Physics Constants and Calculations for Radioactive Decay
 */

class NuclearPhysics {
    constructor() {
        this.halfLife = 5; // seconds
        this.initialNuclei = 100;
        this.remainingNuclei = 100;
        this.decayConstant = Math.log(2) / this.halfLife;
        this.timeElapsed = 0;
    }

    setHalfLife(hl) {
        this.halfLife = hl;
        this.decayConstant = Math.log(2) / this.halfLife;
    }

    reset() {
        this.remainingNuclei = this.initialNuclei;
        this.timeElapsed = 0;
    }

    // Determine if a nucleus decays in this time step dt
    // P(decay) = lambda * dt
    getDecayProbability(dt) {
        return 1 - Math.exp(-this.decayConstant * dt);
    }
}
