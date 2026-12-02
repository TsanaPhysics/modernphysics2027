/**
 * Unified Lab Submission Dock — Modern Physics 2027 (4012920)
 * Maps every virtual lab simulator to its official Lab Worksheet (1–10)
 * and Pre/Post Learning Path so every lab has a consistent submission workflow.
 */
(function () {
    'use strict';

    if (window.__mp2027SubmitBarLoaded) return;
    window.__mp2027SubmitBarLoaded = true;

    const LAB_MAP = [
        { match: /\/labs\/special-relativity\//i, lab: 1, title: 'ปฏิบัติการที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ' },
        { match: /\/labs\/3d-lab\/modules\/relativity\//i, lab: 1, title: 'ปฏิบัติการที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ' },
        { match: /\/labs\/standalone\/Sim_Ch1_/i, lab: 1, title: 'ปฏิบัติการที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ' },
        { match: /\/labs\/weekly\/week-0[123]\.html/i, lab: 1, title: 'ปฏิบัติการที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ' },
        { match: /\/labs\/relativity-chapters\//i, lab: 1, title: 'ปฏิบัติการที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ' },

        { match: /\/labs\/3d-lab\/modules\/blackbody\//i, lab: 2, title: 'ปฏิบัติการที่ 2: การแผ่รังสีวัตถุดำ' },
        { match: /\/labs\/weekly\/week-04\.html/i, lab: 2, title: 'ปฏิบัติการที่ 2: การแผ่รังสีวัตถุดำ & โฟโตอิเล็กทริก' },

        { match: /\/labs\/3d-lab\/modules\/photoelectric\//i, lab: 3, title: 'ปฏิบัติการที่ 3: ปรากฏการณ์โฟโตอิเล็กทริก' },
        { match: /\/labs\/intro-quantum\//i, lab: 3, title: 'ปฏิบัติการที่ 3–4: โฟโตอิเล็กทริก รังสีเอกซ์ & คอมพ์ตัน' },
        { match: /\/labs\/ar-relativity\//i, lab: 3, title: 'ปฏิบัติการที่ 3: โฟโตอิเล็กทริก & คอมพ์ตัน AR' },
        { match: /\/labs\/standalone\/Sim_Ch2_/i, lab: 3, title: 'ปฏิบัติการที่ 3: ปรากฏการณ์โฟโตอิเล็กทริก' },

        { match: /\/labs\/weekly\/week-05\.html/i, lab: 4, title: 'ปฏิบัติการที่ 4: รังสีเอกซ์และการกระเจิงคอมพ์ตัน' },

        { match: /\/labs\/3d-lab\/modules\/duality\//i, lab: 5, title: 'ปฏิบัติการที่ 5: คลื่นสสารเดอบรอยล์และการเลี้ยวเบน' },
        { match: /\/labs\/weekly\/week-06\.html/i, lab: 5, title: 'ปฏิบัติการที่ 5: คลื่นสสารเดอบรอยล์และการเลี้ยวเบน' },

        { match: /\/labs\/3d-lab\/modules\/hydrogen\//i, lab: 6, title: 'ปฏิบัติการที่ 6: สเปกตรัมไฮโดรเจน 5 อนุกรม' },
        { match: /\/labs\/standalone\/Sim_Ch4_/i, lab: 6, title: 'ปฏิบัติการที่ 6: สเปกตรัมไฮโดรเจน' },
        { match: /\/labs\/weekly\/week-07\.html/i, lab: 6, title: 'ปฏิบัติการที่ 6: สเปกตรัมไฮโดรเจน & ฟรังก์-เฮิรตซ์' },
        { match: /\/labs\/weekly\/week-08\.html/i, lab: 6, title: 'ทบทวนกลางภาค — ใบงานปฏิบัติการที่ 1–6' },

        { match: /\/labs\/3d-lab\/modules\/quantum\//i, lab: 7, title: 'ปฏิบัติการที่ 7: บ่อศักย์ชเรอดิงเงอร์ & ทันเนลลิง' },
        { match: /\/labs\/standalone\/Sim_Ch3_/i, lab: 7, title: 'ปฏิบัติการที่ 7: บ่อศักย์ชเรอดิงเงอร์' },
        { match: /\/labs\/weekly\/week-(09|10)\.html/i, lab: 7, title: 'ปฏิบัติการที่ 7: บ่อศักย์ชเรอดิงเงอร์ & ทันเนลลิง' },

        { match: /\/labs\/xr\//i, lab: 8, title: 'ปฏิบัติการที่ 8: ออร์บิทัล 3D สปิน & ซีมาน' },
        { match: /\/labs\/weekly\/week-11\.html/i, lab: 8, title: 'ปฏิบัติการที่ 8: ออร์บิทัล 3D สปิน & ซีมาน' },

        { match: /\/labs\/weekly\/week-12\.html/i, lab: 9, title: 'ปฏิบัติการที่ 9: สารกึ่งตัวนำ & ปฏิบัติการ LED' },

        { match: /\/labs\/3d-lab\/modules\/nuclear\//i, lab: 10, title: 'ปฏิบัติการที่ 10: กัมมันตภาพรังสี & ครึ่งชีวิต' },
        { match: /\/labs\/3d-lab\/modules\/cosmology\//i, lab: 10, title: 'ปฏิบัติการที่ 10: นิวเคลียร์ อนุภาค & จักรวาลวิทยา' },
        { match: /\/labs\/standalone\/Sim_Ch[567]_/i, lab: 10, title: 'ปฏิบัติการที่ 10: นิวเคลียร์ ควาร์ก & จักรวาลวิทยา' },
        { match: /\/labs\/weekly\/week-(13|14|15)\.html/i, lab: 10, title: 'ปฏิบัติการที่ 10: กัมมันตภาพรังสี นิวเคลียร์ & ควาร์ก' }
    ];

    const pathname = window.location.pathname || '';
    const matched = LAB_MAP.find(item => item.match.test(pathname));
    if (!matched) return;

    // Compute relative path to site root based on /labs/... depth
    let rootPrefix = '../../';
    const labsIdx = pathname.indexOf('/labs/');
    if (labsIdx !== -1) {
        const afterLabs = pathname.slice(labsIdx + 1); // e.g. labs/3d-lab/modules/blackbody/index.html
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
                background: rgba(7, 13, 28, 0.92);
                backdrop-filter: blur(14px);
                -webkit-backdrop-filter: blur(14px);
                border: 1px solid rgba(56, 189, 248, 0.42);
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55), 0 0 18px rgba(56, 189, 248, 0.16);
                font-family: 'Sarabun', 'Prompt', system-ui, sans-serif;
                font-size: 12px;
                color: #f8fafc;
                max-width: calc(100vw - 32px);
                flex-wrap: wrap;
            }
            #mp2027-submit-dock a {
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 5px 11px;
                border-radius: 999px;
                font-weight: 600;
                transition: transform 0.15s ease, filter 0.15s ease;
                white-space: nowrap;
            }
            #mp2027-submit-dock a:hover {
                transform: translateY(-1px);
                filter: brightness(1.1);
            }
            .mp-dock-submit {
                background: linear-gradient(135deg, #10b981, #059669);
                color: #03150e !important;
                box-shadow: 0 2px 10px rgba(16, 185, 129, 0.35);
            }
            .mp-dock-prepost {
                background: rgba(56, 189, 248, 0.16);
                color: #7dd3fc !important;
                border: 1px solid rgba(56, 189, 248, 0.35);
            }
            .mp-dock-home {
                background: rgba(148, 163, 184, 0.14);
                color: #e2e8f0 !important;
                border: 1px solid rgba(148, 163, 184, 0.28);
            }
            .mp-dock-close {
                background: transparent;
                border: none;
                color: #94a3b8;
                cursor: pointer;
                padding: 2px 6px;
                font-size: 13px;
                line-height: 1;
                border-radius: 999px;
            }
            .mp-dock-close:hover { color: #fff; background: rgba(255,255,255,0.1); }
            @media (max-width: 640px) {
                #mp2027-submit-dock { bottom: 10px; left: 10px; padding: 5px 8px; font-size: 11px; }
                .mp-dock-label-hide { display: none; }
            }
            @media print { #mp2027-submit-dock { display: none !important; } }
        `;
        document.head.appendChild(style);

        const dock = document.createElement('div');
        dock.id = 'mp2027-submit-dock';
        dock.setAttribute('role', 'region');
        dock.setAttribute('aria-label', 'แถบส่งรายงานปฏิบัติการ');
        dock.innerHTML = `
            <a href="${worksheetUrl}" class="mp-dock-submit" title="ส่งใบงานกลุ่ม + สรุปผล + อภิปราย + คำถาม 3 ข้อ + แนบไฟล์รายงาน">
                <span>📋</span>
                <span>ส่งงาน ${matched.title.split(':')[0]} <span class="mp-dock-label-hide">(กลุ่ม/แนบไฟล์)</span></span>
            </a>
            <a href="${prepostUrl}" class="mp-dock-prepost" title="ทำแบบทดสอบก่อน/หลังเรียนประจำบทที่ ${matched.lab}">
                <span>🧭</span>
                <span>Pre/Post บทที่ ${matched.lab}</span>
            </a>
            <a href="${homeUrl}" class="mp-dock-home" title="กลับหน้าหลักรายวิชา 4012920">
                <span>🏠</span>
            </a>
            <button type="button" class="mp-dock-close" title="ซ่อนแถบชั่วคราว" aria-label="ซ่อนแถบ">✕</button>
        `;

        dock.querySelector('.mp-dock-close').onclick = () => dock.remove();
        document.body.appendChild(dock);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectBar);
    } else {
        injectBar();
    }
})();
