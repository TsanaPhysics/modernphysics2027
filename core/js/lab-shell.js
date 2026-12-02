/**
 * Lab Shell Controller & MathJax 3 Engine Integrator
 * Modern Physics 2027 Component Infrastructure
 */

(function (root) {
    'use strict';

    const LabShell = {
        init: function (config = {}) {
            const { title = 'Modern Physics Lab', moduleCode = '4012920', currentModule = '' } = config;

            // Apply Theme preference from localStorage
            const savedTheme = localStorage.getItem('mp_theme') || 'dark';
            document.documentElement.setAttribute('data-theme', savedTheme);

            // Load and configure MathJax 3 for rendering beautiful LaTeX math
            this.loadMathJax();

            // Bind sound to all science sliders
            document.querySelectorAll('.science-slider').forEach(slider => {
                slider.addEventListener('input', () => {
                    if (root.QuantumAudio) {
                        root.QuantumAudio.playTick(600 + (Number(slider.value) || 0) % 400);
                    }
                });
            });
        },

        loadMathJax: function () {
            if (!window.MathJax) {
                window.MathJax = {
                    tex: {
                        inlineMath: [['$', '$'], ['\\(', '\\)']],
                        displayMath: [['$$', '$$'], ['\\[', '\\]']],
                        processEscapes: true,
                        tags: 'ams'
                    },
                    options: {
                        skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
                    },
                    startup: {
                        pageReady: () => {
                            return MathJax.startup.defaultPageReady().then(() => {
                                document.querySelectorAll('.math-loading').forEach(el => el.classList.remove('math-loading'));
                            });
                        }
                    }
                };
                const script = document.createElement('script');
                script.id = 'MathJax-script';
                script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
                script.async = true;
                document.head.appendChild(script);
            } else if (window.MathJax.typesetPromise) {
                this.renderMath();
            }
        },

        renderMath: function (elements) {
            const run = () => {
                if (window.MathJax && window.MathJax.typesetPromise) {
                    const target = elements ? (Array.isArray(elements) ? elements : [elements]) : undefined;
                    if (target && window.MathJax.typesetClear) window.MathJax.typesetClear(target);
                    window.MathJax.typesetPromise(target).catch(err => {
                        console.warn('MathJax typeset error:', err);
                    });
                }
            };
            if (window.MathJax && window.MathJax.startup && window.MathJax.startup.promise) {
                window.MathJax.startup.promise.then(run).catch(() => {});
            } else if (window.MathJax && window.MathJax.typesetPromise) {
                run();
            } else {
                const script = document.getElementById('MathJax-script');
                if (script) {
                    script.addEventListener('load', () => setTimeout(() => this.renderMath(elements), 60), { once: true });
                }
            }
        },

        toggleTheme: function () {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('mp_theme', next);
        },

        toggleFullscreen: function () {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.warn(`Error attempting to enable full-screen mode: ${err.message}`);
                });
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
            }
        }
    };

    root.LabShell = LabShell;
})(typeof window !== 'undefined' ? window : this);
