/**
 * Quantum & Acoustic Feedback Synthesizer
 * Web Audio API based, Zero external dependencies
 * Modern Physics 2027 Architecture
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.QuantumAudio = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    let audioCtx = null;
    let isMuted = (typeof localStorage !== 'undefined' && localStorage.getItem('mp2027_audio_muted') === '1');

    function getAudioContext() {
        if (!audioCtx && typeof window !== 'undefined') {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                audioCtx = new AudioContextClass();
            }
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        return audioCtx;
    }

    const QuantumAudio = {
        mute: function (val) {
            isMuted = !!val;
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('mp2027_audio_muted', isMuted ? '1' : '0');
            }
        },

        toggleMute: function () {
            this.mute(!isMuted);
            return isMuted;
        },

        isMuted: function () {
            return isMuted;
        },

        // Geiger-Müller counter radioactive click
        playGeiger: function () {
            if (isMuted) return;
            const ctx = getAudioContext();
            if (!ctx) return;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(1400 + Math.random() * 600, ctx.currentTime);
            gain.gain.setValueAtTime(0.06, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.015);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.018);
        },

        // Harmonic confirmation chime when recording telemetry / submitting worksheet
        playSuccess: function () {
            if (isMuted) return;
            const ctx = getAudioContext();
            if (!ctx) return;

            [523.25, 659.25, 783.99].forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const t0 = ctx.currentTime + idx * 0.06;
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, t0);
                gain.gain.setValueAtTime(0.06, t0);
                gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t0);
                osc.stop(t0 + 0.2);
            });
        },

        // Click / Tick for dial steps
        playTick: function (pitch = 800) {
            if (isMuted) return;
            const ctx = getAudioContext();
            if (!ctx) return;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(pitch, ctx.currentTime);

            gain.gain.setValueAtTime(0.05, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.05);
        },

        // Energy emission chime (proportional to photon energy)
        playEmission: function (energyEv) {
            if (isMuted) return;
            const ctx = getAudioContext();
            if (!ctx) return;

            // Map energy (1 eV - 10 eV) to audible frequency (220 Hz - 1760 Hz)
            const clamped = Math.max(1, Math.min(energyEv, 12));
            const freq = 220 * Math.pow(2, (clamped - 1) / 3);

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.2, ctx.currentTime + 0.15);

            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.26);
        },

        // Relativistic warp / Doppler hum
        playWarp: function (velocityFraction) {
            if (isMuted) return;
            const ctx = getAudioContext();
            if (!ctx) return;

            const freq = 120 + velocityFraction * 400;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);

            gain.gain.setValueAtTime(0.03, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.13);
        }
    };

    return QuantumAudio;
}));

