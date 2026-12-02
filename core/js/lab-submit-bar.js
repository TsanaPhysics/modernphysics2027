/**
 * Unified 3-Tier Lab Submission Dock — Modern Physics 2027 (4012920)
 * Distinguishes the 10 Core Graded Labs (tier: 'core') from the 35 Lecture/Supplementary
 * interactive demos (tier: 'support') so students always know exactly what to submit.
 */
(function () {
    'use strict';

    if (window.__mp2027SubmitBarLoaded) return;
    window.__mp2027SubmitBarLoaded = true;

    const LAB_MAP = [
        // 10 CORE GRADED LABS (Primary required apparatus)
        { match: /\/labs\/special-relativity\//i, lab: 1, tier: 'core', title: 'ปฏิบัติการที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ' },
        { match: /\/labs\/3d-lab\/modules\/blackbody\//i, lab: 2, tier: 'core', title: 'ปฏิบัติการที่ 2: การแผ่รังสีวัตถุดำ' },
        { match: /\/labs\/3d-lab\/modules\/photoelectric\//i, lab: 3, tier: 'core', title: 'ปฏิบัติการที่ 3: ปรากฏการณ์โฟโตอิเล็กทริก' },
        { match: /\/labs\/intro-quantum\//i, lab: 4, tier: 'core', title: 'ปฏิบัติการที่ 4: รังสีเอกซ์ & การกระเจิงคอมพ์ตัน' },
        { match: /\/labs\/3d-lab\/modules\/duality\//i, lab: 5, tier: 'core', title: 'ปฏิบัติการที่ 5: คลื่นสสารเดอบรอยล์และการเลี้ยวเบน' },
        { match: /\/labs\/3d-lab\/modules\/hydrogen\//i, lab: 6, tier: 'core', title: 'ปฏิบัติการที่ 6: สเปกตรัมไฮโดรเจน 5 อนุกรม' },
        { match: /\/labs\/3d-lab\/modules\/quantum\//i, lab: 7, tier: 'core', title: 'ปฏิบัติการที่ 7: บ่อศักย์ชเรอดิงเงอร์ & ทันเนลลิง' },
        { match: /\/labs\/xr\//i, lab: 8, tier: 'core', title: 'ปฏิบัติการที่ 8: ออร์บิทัล 3D สปิน & ซีมาน' },
        { match: /\/labs\/weekly\/week-12\.html/i, lab: 9, tier: 'core', title: 'ปฏิบัติการที่ 9: สารกึ่งตัวนำ & ปฏิบัติการ LED' },
        { match: /\/labs\/3d-lab\/modules\/nuclear\//i, lab: 10, tier: 'core', title: 'ปฏิบัติการที่ 10: กัมมันตภาพรังสี & ครึ่งชีวิต' },

        // LECTURE DEMOS & SUPPLEMENTARY MEDIA (35 pages — optional / no separate submission)
        { match: /\/labs\/3d-lab\/modules\/relativity\//i, lab: 1, tier: 'support', title: 'บทที่ 1: สัมพัทธภาพพิเศษ' },
        { match: /\/labs\/standalone\/Sim_Ch1_/i, lab: 1, tier: 'support', title: 'บทที่ 1: สัมพัทธภาพพิเศษ' },
        { match: /\/labs\/weekly\/week-0[123]\.html/i, lab: 1, tier: 'support', title: 'บทที่ 1: สัมพัทธภาพพิเศษ' },
        { match: /\/labs\/relativity-chapters\//i, lab: 1, tier: 'support', title: 'บทที่ 1: สัมพัทธภาพพิเศษ' },
        { match: /\/labs\/weekly\/week-04\.html/i, lab: 2, tier: 'support', title: 'บทที่ 2: การแผ่รังสีวัตถุดำ' },
        { match: /\/labs\/ar-relativity\//i, lab: 3, tier: 'support', title: 'บทที่ 3: โฟโตอิเล็กทริก & คอมพ์ตัน AR' },
        { match: /\/labs\/standalone\/Sim_Ch2_/i, lab: 3, tier: 'support', title: 'บทที่ 3: โฟโตอิเล็กทริก' },
        { match: /\/labs\/weekly\/week-05\.html/i, lab: 4, tier: 'support', title: 'บทที่ 4: รังสีเอกซ์ & คอมพ์ตัน' },
        { match: /\/labs\/weekly\/week-06\.html/i, lab: 5, tier: 'support', title: 'บทที่ 5: คลื่นสสารเดอบรอยล์' },
        { match: /\/labs\/standalone\/Sim_Ch4_/i, lab: 6, tier: 'support', title: 'บทที่ 6: สเปกตรัมไฮโดรเจน' },
        { match: /\/labs\/weekly\/week-07\.html/i, lab: 6, tier: 'support', title: 'บทที่ 6: อะตอมโบร์ & ฟรังก์-เฮิรตซ์' },
        { match: /\/labs\/weekly\/week-08\.html/i, lab: 6, tier: 'support', title: 'ทบทวนกลางภาค (บทที่ 1–6)' },
        { match: /\/labs\/standalone\/Sim_Ch3_/i, lab: 7, tier: 'support', title: 'บทที่ 7: บ่อศักย์ชเรอดิงเงอร์' },
        { match: /\/labs\/weekly\/week-(09|10)\.html/i, lab: 7, tier: 'support', title: 'บทที่ 7: กลศาสตร์ควอนตัม' },
        { match: /\/labs\/weekly\/week-11\.html/i, lab: 8, tier: 'support', title: 'บทที่ 8: ออร์บิทัล 3D & ซีมาน' },
        { match: /\/labs\/3d-lab\/modules\/cosmology\//i, lab: 10, tier: 'support', title: 'บทที่ 10: จักรวาลวิทยา' },
        { match: /\/labs\/standalone\/Sim_Ch[567]_/i, lab: 10, tier: 'support', title: 'บทที่ 10: นิวเคลียร์ & ควาร์ก' },
        { match: /\/labs\/weekly\/week-(13|14|15)\.html/i, lab: 10, tier: 'support', title: 'บทที่ 10: นิวเคลียร์ & อนุภาค' }
    ];

    const pathname = window.location.pathname || '';
    const matched = LAB_MAP.find(item => item.match.test(pathname));
    if (!matched) return;

    const isCore = matched.tier === 'core';

    let rootPrefix = '../../';
    const labsIdx = pathname.indexOf('/labs/');
    if (labsIdx !== -1) {
        const afterLabs = pathname.slice(labsIdx + 1);
        const depth = afterLabs.split('/').length - 1;
        rootPrefix = '../'.repeat(depth);
    }

    const worksheetUrl = `${rootPrefix}assessment/worksheets.html?lab=${matched.lab}`;
    const prepostUrl = `${rootPrefix}assessment/prepost.html?unit=${matched.lab}`;
    const homeUrl = `${rootPrefix}index.html`;

    function injectBar() {
        if (document.getElementById('mp2027-submit-dock')) return;

        const style = document.createElement('style');
        style.textContent = `
            #mp2027-submit-dock {
                position: fixed;
                bottom: 16px;
                left: 16px;
                z-index: 9990;
                display: flex;
                align-items: center;
                gap: 6px;
                padding: 6px 10px;
                border-radius: 999px;
                background: rgba(7, 13, 28, 0.93);
                backdrop-filter: blur(14px);
                -webkit-backdrop-filter: blur(14px);
                border: 1px solid ${isCore ? 'rgba(16, 185, 129, 0.55)' : 'rgba(56, 189, 248, 0.4)'};
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
                font-family: 'Sarabun', 'Prompt', system-ui, sans-serif;
                font-size: 12px;
                color: #f8fafc;
                max-width: calc(100vw - 32px);
                flex-wrap: wrap;
            }
            .mp-dock-tag {
                display: inline-flex; align-items: center; gap: 4px;
                padding: 4px 9px; border-radius: 999px;
                font-weight: 700; font-size: 11px; white-space: nowrap;
            }
            .mp-dock-tag.core { background: rgba(16, 185, 129, 0.16); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
            .mp-dock-tag.support { background: rgba(56, 189, 248, 0.14); color: #7dd3fc; border: 1px solid rgba(56, 189, 248, 0.35); }
            #mp2027-submit-dock a {
                text-decoration: none;
                display: inline-flex; align-items: center; gap: 5px;
                padding: 5px 11px; border-radius: 999px;
                font-weight: 600; white-space: nowrap;
                transition: transform 0.15s ease, filter 0.15s ease;
            }
            #mp2027-submit-dock a:hover { transform: translateY(-1px); filter: brightness(1.1); }
            .mp-dock-submit-core {
                background: linear-gradient(135deg, #10b981, #059669);
                color: #03150e !important;
                box-shadow: 0 2px 10px rgba(16, 185, 129, 0.35);
            }
            .mp-dock-sync {
                background: linear-gradient(135deg, #38bdf8, #0284c7);
                color: #03131e !important;
                border: none;
                cursor: pointer;
                display: inline-flex; align-items: center; gap: 5px;
                padding: 5px 11px; border-radius: 999px;
                font-family: inherit; font-size: 12px; font-weight: 700; white-space: nowrap;
                box-shadow: 0 2px 10px rgba(56, 189, 248, 0.35);
                transition: transform 0.15s ease, filter 0.15s ease;
            }
            .mp-dock-sync:hover { transform: translateY(-1px); filter: brightness(1.12); }
            .mp-dock-submit-support {
                background: rgba(16, 185, 129, 0.14);
                color: #6ee7b7 !important;
                border: 1px solid rgba(16, 185, 129, 0.35);
            }
            .mp-dock-prepost {
                background: rgba(56, 189, 248, 0.15);
                color: #7dd3fc !important;
                border: 1px solid rgba(56, 189, 248, 0.32);
            }
            .mp-dock-home {
                background: rgba(148, 163, 184, 0.14);
                color: #e2e8f0 !important;
                border: 1px solid rgba(148, 163, 184, 0.28);
            }
            .mp-dock-close {
                background: transparent; border: none; color: #94a3b8;
                cursor: pointer; padding: 2px 6px; font-size: 13px; line-height: 1; border-radius: 999px;
            }
            .mp-dock-close:hover { color: #fff; background: rgba(255,255,255,0.1); }
            @media (max-width: 640px) {
                #mp2027-submit-dock { bottom: 10px; left: 10px; padding: 5px 8px; font-size: 11px; }
                .mp-dock-hide-sm { display: none; }
            }
            @media print { #mp2027-submit-dock { display: none !important; } }
        `;
        document.head.appendChild(style);

        const dock = document.createElement('div');
        dock.id = 'mp2027-submit-dock';
        dock.setAttribute('role', 'region');
        dock.setAttribute('aria-label', 'แถบสถานะและส่งรายงานปฏิบัติการ');

        if (isCore) {
            dock.innerHTML = `
                <span class="mp-dock-tag core">✅ ปฏิบัติการบังคับส่งที่ ${matched.lab}/10</span>
                <button type="button" class="mp-dock-sync" id="mpDockSyncBtn" title="บันทึกค่าที่วัดได้จาก Simulator เข้าตารางใบงานอัตโนมัติ (Telemetry Sync)">
                    <span>📡</span>
                    <span>บันทึกค่าเข้าใบงาน</span>
                </button>
                <a href="${worksheetUrl}" class="mp-dock-submit-core" title="ส่งใบงานกลุ่ม + สรุปผล + อภิปราย + คำถาม 3 ข้อ + แนบไฟล์รายงาน">
                    <span>📋</span>
                    <span>ส่งรายงานกลุ่ม <span class="mp-dock-hide-sm">(แนบไฟล์)</span></span>
                </a>
                <a href="${prepostUrl}" class="mp-dock-prepost" title="ทำ Pre-Test → เรียน → Post-Test เพื่อปลดล็อกปฏิบัติการ">
                    <span>🧭</span>
                    <span>Pre/Post</span>
                </a>
                <a href="${homeUrl}" class="mp-dock-home" title="กลับหน้าหลักรายวิชา 4012920">🏠</a>
                <button type="button" class="mp-dock-close" title="ซ่อนแถบชั่วคราว" aria-label="ซ่อนแถบ">✕</button>
            `;
        } else {
            dock.innerHTML = `
                <span class="mp-dock-tag support">📖 สื่อเสริมบทที่ ${matched.lab} <span class="mp-dock-hide-sm">(ไม่ต้องส่งแยก)</span></span>
                <a href="${worksheetUrl}" class="mp-dock-submit-support" title="ไปหน้าส่งรายงานหลักของปฏิบัติการที่ ${matched.lab}">
                    <span>📋</span>
                    <span>ไปหน้าส่งปฏิบัติการที่ ${matched.lab}</span>
                </a>
                <a href="${homeUrl}" class="mp-dock-home" title="กลับหน้าหลักรายวิชา 4012920">🏠</a>
                <button type="button" class="mp-dock-close" title="ซ่อนแถบชั่วคราว" aria-label="ซ่อนแถบ">✕</button>
            `;
        }

        dock.querySelector('.mp-dock-close').onclick = () => dock.remove();
        const syncBtn = dock.querySelector('#mpDockSyncBtn');
        if (syncBtn) {
            syncBtn.onclick = () => ensureTelemetryLoaded(() => captureCoreLabTelemetry(matched.lab));
        }
        document.body.appendChild(dock);
    }

    function ensureTelemetryLoaded(cb) {
        if (window.LabTelemetry) { cb(); return; }
        const s = document.createElement('script');
        s.src = `${rootPrefix}core/engine/telemetry-bridge.js`;
        s.onload = cb;
        document.head.appendChild(s);
    }

    function nearestIndex(arr, val) {
        let best = 0, bestDist = Infinity;
        for (let i = 0; i < arr.length; i++) {
            const d = Math.abs(arr[i] - val);
            if (d < bestDist) { bestDist = d; best = i; }
        }
        return best;
    }

    function nextUnrecordedIndex(labKey, maxRows) {
        const pending = window.LabTelemetry ? window.LabTelemetry.getPending(String(labKey)) : null;
        const used = new Set(((pending && pending.entries) || []).map(e => e.rowIndex));
        for (let i = 0; i < maxRows; i++) {
            if (!used.has(i)) return i;
        }
        return 0;
    }

    function captureCoreLabTelemetry(labNum) {
        const key = String(labNum);
        const HC = 1239.84193;
        const readNum = (ids, fallback) => {
            for (const id of ids) {
                const el = document.getElementById(id);
                if (el && el.value !== undefined && el.value !== '') {
                    const n = parseFloat(el.value);
                    if (isFinite(n)) return n;
                }
            }
            return fallback;
        };

        if (labNum === 1) {
            const rows = [0.2, 0.4, 0.6, 0.8, 0.95];
            let beta = readNum(['slider-v3', 'slider-v', 'slider-v4', 'slider-v5'], 0.60);
            if (beta > 1) beta = beta / 100;
            beta = Math.min(0.99, Math.max(0.05, beta));
            const rowIndex = nearestIndex(rows, beta);
            const g = 1 / Math.sqrt(1 - beta * beta);
            const t = +g.toFixed(3);
            const L = +(10 / g).toFixed(2);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { t, L },
                label: `v = ${beta.toFixed(2)}c → t = ${t} μs, L = ${L} m (แถว ${rows[rowIndex].toFixed(2)}c)`
            });
        } else if (labNum === 2) {
            const rows = [3000, 4000, 5000, 6000, 7000];
            const T = readNum(['temp-slider', 'slider-temp'], 5000);
            const rowIndex = nearestIndex(rows, T);
            const lm = +(2.8977719e6 / T).toFixed(1);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { lm },
                label: `T = ${Math.round(T)} K → λ_max = ${lm} nm (แถว ${rows[rowIndex]} K)`
            });
        } else if (labNum === 3) {
            const rows = [300, 350, 400, 450, 500];
            const lam = readNum(['wavelength-slider', 'slider-lam'], 400);
            const rowIndex = nearestIndex(rows, lam);
            const vs = Math.max(0, +(HC / lam - 2.36).toFixed(2));
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { vs },
                label: `λ = ${Math.round(lam)} nm → V_s = ${vs} V (แถว ${rows[rowIndex]} nm)`
            });
        } else if (labNum === 4) {
            const rows = [30, 60, 90, 120, 180];
            const deg = readNum(['slider-cangle'], 90);
            const rowIndex = nearestIndex(rows, deg);
            const dl = +(2.42631 * (1 - Math.cos(deg * Math.PI / 180))).toFixed(3);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { dl },
                label: `θ = ${Math.round(deg)}° → Δλ = ${dl} pm (แถว ${rows[rowIndex]}°)`
            });
        } else if (labNum === 5) {
            const rows = [50, 100, 150];
            const rowIndex = nextUnrecordedIndex(key, rows.length);
            const V = rows[rowIndex];
            const lm = +(1.2264 / Math.sqrt(V)).toFixed(4);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { lm },
                label: `V = ${V} V → λ_deBroglie = ${lm} nm`
            });
        } else if (labNum === 6) {
            const rows = [['H_α', 3], ['H_β', 4], ['H_γ', 5], ['H_δ', 6]];
            const rowIndex = nextUnrecordedIndex(key, rows.length);
            const [name, ni] = rows[rowIndex];
            const lm = +(1e9 / (1.09678e7 * (0.25 - 1 / (ni * ni)))).toFixed(1);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { lm },
                label: `Balmer ${name} (n=${ni}→2) → λ = ${lm} nm`
            });
        } else if (labNum === 7) {
            const rows = [1, 2, 3];
            const rowIndex = nextUnrecordedIndex(key, rows.length);
            const n = rows[rowIndex];
            const em = +(1.504 * n * n).toFixed(3);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { em },
                label: `สถานะควอนตัม n = ${n} (จุดบัพ ${n - 1}) → E_${n} = ${em} eV`
            });
        } else if (labNum === 8) {
            const rows = [0.5, 1.0, 2.0];
            const rowIndex = nextUnrecordedIndex(key, rows.length);
            const B = rows[rowIndex];
            const dlm = +(656.1 * 656.1 * 5.788e-5 * B / HC).toFixed(4);
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { dlm },
                label: `สนามแม่เหล็ก B = ${B.toFixed(1)} T → Zeeman Δλ = ${dlm} nm`
            });
        } else if (labNum === 9) {
            const leds = [
                { name: 'แดง (630 nm)', vDef: 1.97 },
                { name: 'เหลือง (590 nm)', vDef: 2.10 },
                { name: 'เขียว (525 nm)', vDef: 2.36 },
                { name: 'น้ำเงิน (465 nm)', vDef: 2.67 }
            ];
            let rowIndex = nextUnrecordedIndex(key, leds.length);
            // Detect currently selected LED button in week-12.html (btnLED_1..4 map to rows 0..3)
            for (let b = 1; b <= 4; b++) {
                const btn = document.getElementById('btnLED_' + b);
                if (btn && btn.className && btn.className.includes('shadow')) {
                    rowIndex = b - 1;
                    break;
                }
            }
            const vfSlider = document.getElementById('sliderM3VF');
            const von = vfSlider ? +parseFloat(vfSlider.value || leds[rowIndex].vDef).toFixed(2) : leds[rowIndex].vDef;
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { von },
                label: `LED ${leds[rowIndex].name} → V_on = ${von} V`
            });
        } else if (labNum === 10) {
            const rowIndex = nextUnrecordedIndex(key, 11);
            const exact = 100 * Math.pow(5 / 6, rowIndex);
            const n = rowIndex === 0 ? 100 : Math.max(1, Math.round(exact));
            window.LabTelemetry.record(key, {
                rowIndex,
                values: { n },
                label: `รอบที่ ${rowIndex} → นิวเคลียสที่เหลือ N = ${n}`
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectBar);
    } else {
        injectBar();
    }
})();
