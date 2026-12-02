/**
 * QuantumOscilloscope — 60 FPS Zero-GC HiDPI Scientific Graph & Live Trace Engine
 * Modern Physics 2027 Core Engine
 */

(function (root) {
    'use strict';

    class QuantumOscilloscope {
        constructor(canvas, opts = {}) {
            this.canvas = typeof canvas === 'string' ? document.getElementById(canvas) : canvas;
            this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
            this.opts = Object.assign({
                bg: '#070b14',
                gridColor: 'rgba(56, 189, 248, 0.12)',
                axisColor: 'rgba(148, 163, 184, 0.45)',
                textColor: '#94a3b8',
                xLabel: 'x',
                yLabel: 'y',
                xMin: 0,
                xMax: 10,
                yMin: 0,
                yMax: 10,
                padding: { top: 20, right: 18, bottom: 32, left: 46 }
            }, opts);
            this.channels = [];
            this.resize();
        }

        resize() {
            if (!this.canvas || !this.ctx) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = this.canvas.getBoundingClientRect();
            const w = Math.max(200, Math.floor(rect.width || this.canvas.width || 320));
            const h = Math.max(120, Math.floor(rect.height || this.canvas.height || 180));
            this.width = w;
            this.height = h;
            this.canvas.width = w * dpr;
            this.canvas.height = h * dpr;
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        setChannels(channels) {
            this.channels = channels || [];
            this.render();
        }

        mapX(val) {
            const p = this.opts.padding;
            const plotW = this.width - p.left - p.right;
            const t = (val - this.opts.xMin) / (this.opts.xMax - this.opts.xMin || 1);
            return p.left + t * plotW;
        }

        mapY(val) {
            const p = this.opts.padding;
            const plotH = this.height - p.top - p.bottom;
            const t = (val - this.opts.yMin) / (this.opts.yMax - this.opts.yMin || 1);
            return p.top + (1 - t) * plotH;
        }

        render() {
            if (!this.ctx) return;
            const ctx = this.ctx;
            const p = this.opts.padding;
            const plotW = this.width - p.left - p.right;
            const plotH = this.height - p.top - p.bottom;

            // Background
            ctx.fillStyle = this.opts.bg;
            ctx.fillRect(0, 0, this.width, this.height);

            // Grid (5x4 divisions)
            ctx.strokeStyle = this.opts.gridColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i <= 5; i++) {
                const gx = p.left + (plotW * i) / 5;
                ctx.moveTo(gx, p.top);
                ctx.lineTo(gx, p.top + plotH);
            }
            for (let j = 0; j <= 4; j++) {
                const gy = p.top + (plotH * j) / 4;
                ctx.moveTo(p.left, gy);
                ctx.lineTo(p.left + plotW, gy);
            }
            ctx.stroke();

            // Axes & labels
            ctx.strokeStyle = this.opts.axisColor;
            ctx.beginPath();
            ctx.moveTo(p.left, p.top);
            ctx.lineTo(p.left, p.top + plotH);
            ctx.lineTo(p.left + plotW, p.top + plotH);
            ctx.stroke();

            ctx.fillStyle = this.opts.textColor;
            ctx.font = '11px JetBrains Mono, monospace';
            ctx.textAlign = 'right';
            ctx.fillText(this.opts.yMax.toFixed(1), p.left - 6, p.top + 8);
            ctx.fillText(this.opts.yMin.toFixed(1), p.left - 6, p.top + plotH);
            ctx.textAlign = 'center';
            ctx.fillText(this.opts.xLabel, p.left + plotW / 2, this.height - 8);

            // Plot channels
            for (let c = 0; c < this.channels.length; c++) {
                const ch = this.channels[c];
                const pts = ch.points;
                if (!pts || pts.length === 0) continue;

                ctx.strokeStyle = ch.color || '#38bdf8';
                ctx.lineWidth = ch.lineWidth || 2;
                ctx.beginPath();
                for (let i = 0; i < pts.length; i++) {
                    const px = this.mapX(pts[i][0]);
                    const py = this.mapY(pts[i][1]);
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();

                // Optional highlight marker
                if (ch.marker) {
                    const mx = this.mapX(ch.marker[0]);
                    const my = this.mapY(ch.marker[1]);
                    ctx.fillStyle = ch.color || '#38bdf8';
                    ctx.beginPath();
                    ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        exportPNG(filename = 'modernphysics-oscilloscope.png') {
            if (!this.canvas) return;
            const a = document.createElement('a');
            a.href = this.canvas.toDataURL('image/png');
            a.download = filename;
            a.click();
        }
    }

    root.QuantumOscilloscope = QuantumOscilloscope;
})(typeof window !== 'undefined' ? window : this);
