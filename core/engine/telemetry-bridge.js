/**
 * Lab-to-Worksheet Telemetry Bridge
 * Modern Physics 2027 — Connects 3D/AR/XR Simulators directly to OBE Worksheets & PhARxAI Copilot
 */

(function (root) {
    'use strict';

    const STORAGE_KEY = 'mp2027_telemetry_v1';

    function resolveSiteBase() {
        const scripts = document.querySelectorAll('script[src*="telemetry-bridge.js"]');
        if (scripts.length > 0) {
            const src = scripts[scripts.length - 1].getAttribute('src') || '';
            const idx = src.indexOf('core/engine/telemetry-bridge.js');
            if (idx !== -1) return src.slice(0, idx);
        }
        return '';
    }

    const SITE_BASE = resolveSiteBase();

    function readStore() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        } catch {
            return {};
        }
    }

    function writeStore(store) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        } catch (err) {
            console.warn('LabTelemetry storage error:', err);
        }
    }

    function showToast(message, labKey) {
        let toast = document.getElementById('mpTelemetryToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'mpTelemetryToast';
            toast.style.cssText = [
                'position:fixed', 'bottom:24px', 'left:24px', 'z-index:99998',
                'background:rgba(14,20,34,0.96)', 'color:#f8fafc',
                'border:1px solid rgba(16,185,129,0.55)', 'border-radius:12px',
                'padding:12px 16px', 'max-width:380px',
                'box-shadow:0 16px 40px rgba(0,0,0,0.55)',
                'backdrop-filter:blur(14px)', 'font-family:var(--font-ui,Sarabun,sans-serif)',
                'font-size:0.86rem', 'display:flex', 'flex-direction:column', 'gap:8px',
                'transition:opacity 0.25s ease, transform 0.25s ease'
            ].join(';');
            document.body.appendChild(toast);
        }

        const wsUrl = `${SITE_BASE}assessment/worksheets.html?lab=${encodeURIComponent(labKey)}&import=1`;
        toast.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                <span style="color:#34d399;font-weight:700;">📡 บันทึกค่าเข้าใบงานแล้ว</span>
                <button onclick="this.closest('#mpTelemetryToast').style.display='none'" style="background:none;border:none;color:#94a3b8;cursor:pointer;font-size:1rem;">✕</button>
            </div>
            <div style="color:#cbd5e1;line-height:1.45;">${message}</div>
            <div style="display:flex;gap:8px;">
                <a href="${wsUrl}" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:8px;background:linear-gradient(135deg,#10b981,#059669);color:#04120c;font-weight:700;text-decoration:none;font-size:0.8rem;">📋 เปิดใบงานเพื่อเติมค่าอัตโนมัติ ↗</a>
            </div>
        `;
        toast.style.display = 'flex';
        toast.style.opacity = '1';

        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => { toast.style.display = 'none'; }, 280);
        }, 7000);
    }

    const LabTelemetry = {
        /**
         * Publish live lab parameters to window.MP_LAB_CONTEXT so PhARxAI Copilot (Ollama)
         * understands the student's current experiment setup.
         */
        setContext: function (contextObj) {
            root.MP_LAB_CONTEXT = Object.assign({}, root.MP_LAB_CONTEXT || {}, contextObj, {
                updatedAt: new Date().toISOString()
            });
        },

        /**
         * Record one or more experimental measurements for a worksheet labKey ('A', '1'..'6', 'B').
         * @param {string} labKey - Key in assessment/worksheets.html LAB_DATA ('A', '1', '2', '3', '4', 'B', '5', '6')
         * @param {Object} entry - { rowIndex (optional), matchValue (optional), values: { field: num }, label: string }
         */
        record: function (labKey, entry) {
            const store = readStore();
            if (!store[labKey]) {
                store[labKey] = { labKey, updatedAt: null, entries: [] };
            }
            const item = Object.assign({ timestamp: new Date().toISOString() }, entry);
            // Replace existing entry for same rowIndex if provided
            if (typeof item.rowIndex === 'number') {
                const idx = store[labKey].entries.findIndex(e => e.rowIndex === item.rowIndex);
                if (idx >= 0) store[labKey].entries[idx] = item;
                else store[labKey].entries.push(item);
            } else {
                store[labKey].entries.push(item);
            }
            store[labKey].updatedAt = item.timestamp;
            writeStore(store);

            if (root.QuantumAudio && root.QuantumAudio.playSuccess) {
                root.QuantumAudio.playSuccess();
            } else if (root.QuantumAudio && root.QuantumAudio.playEmission) {
                root.QuantumAudio.playEmission(6);
            }

            const count = store[labKey].entries.length;
            showToast(`${entry.label || 'บันทึกข้อมูลการทดลองเรียบร้อย'} (สะสม ${count} แถวสำหรับปฏิบัติการ ${labKey})`, labKey);
            return store[labKey];
        },

        getPending: function (labKey) {
            const store = readStore();
            return labKey ? (store[labKey] || null) : store;
        },

        clear: function (labKey) {
            const store = readStore();
            if (labKey) delete store[labKey];
            else {
                localStorage.removeItem(STORAGE_KEY);
                return;
            }
            writeStore(store);
        }
    };

    root.LabTelemetry = LabTelemetry;
})(typeof window !== 'undefined' ? window : this);
