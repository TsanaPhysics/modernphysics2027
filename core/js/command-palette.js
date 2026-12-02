/**
 * Command Palette Controller (Cmd+K / Ctrl+K)
 * Fast navigation & dynamic indexing engine across Modern Physics 2027
 * Auto-resolves site root path so Cmd+K works from any subdirectory.
 */

(function () {
    'use strict';

    // Resolve site root relative to this script's location (.../core/js/command-palette.js)
    function resolveSiteBase() {
        const scripts = document.querySelectorAll('script[src*="command-palette.js"]');
        if (scripts.length > 0) {
            const src = scripts[scripts.length - 1].getAttribute('src') || '';
            const idx = src.indexOf('core/js/command-palette.js');
            if (idx !== -1) {
                return src.slice(0, idx);
            }
        }
        return '';
    }

    const SITE_BASE = resolveSiteBase();

    // Fallback index (also merged with data/catalog.json when loaded over HTTP)
    let searchItems = [
        { title: 'หน้าหลัก Modern Physics 2027 Hub', desc: 'กลับสู่ศูนย์รวมบทเรียน แล็บ 3D และเอกสารทั้งหมด', url: 'index.html', category: 'Home' },
        { title: 'Quantum XR Spatial Studio (WebXR / Three.js)', desc: 'สตูดิโอจำลองกาลอวกาศ หมอกควอนตัม และการประกอบควาร์ก 5 สถานี', url: 'labs/xr/index.html', category: 'XR Studio' },
        { title: 'Modern Physics 3D Lab Hub (8 โมดูล)', desc: 'ศูนย์รวมห้องปฏิบัติการ 3 มิติ ครบ 8 โมดูลหลัก', url: 'labs/3d-lab/index.html', category: 'Virtual Lab' },
        { title: 'Special Relativity 3D Suite (6 สถานี)', desc: 'ชุดจำลองทฤษฎีสัมพัทธภาพพิเศษ 6 สถานี', url: 'labs/special-relativity/index.html', category: 'Virtual Lab' },
        { title: 'Quantum Theory of Light 3D Suite (5 สถานี)', desc: 'วัตถุดำ โฟโตอิเล็กทริก รังสีเอกซ์ คอมพ์ตัน และการผลิตคู่', url: 'labs/intro-quantum/index.html', category: 'Virtual Lab' },
        { title: 'Relativity AR MediaPipe Station', desc: 'แล็บตรวจจับมือ AR + Live Oscilloscope', url: 'labs/ar-relativity/index.html', category: 'AR Lab' },
        { title: 'Standalone Chapter Simulations (Ch. 1–7)', desc: 'คลังแบบจำลองฟิสิกส์รายบท 1–7', url: 'labs/standalone/index.html', category: 'Virtual Lab' },
        { title: 'Photoelectric Effect 3D Lab', desc: 'สถานีทดลองปรากฏการณ์โฟโตอิเล็กทริกและค่ายับยั้ง V0', url: 'labs/3d-lab/modules/photoelectric/index.html', category: 'Virtual Lab' },
        { title: 'Hydrogen Spectrum & Bohr Model', desc: 'การเลื่อนชั้นพลังงานและสเปกตรัมไฮโดรเจน', url: 'labs/3d-lab/modules/hydrogen/index.html', category: 'Virtual Lab' },
        { title: 'Special Relativity 3D Lab', desc: 'การแปลงลอเรนซ์ การยืดของเวลา และการหดสั้นของความยาว', url: 'labs/3d-lab/modules/relativity/index.html', category: 'Virtual Lab' },
        { title: 'Quantum Mechanics Potential Well', desc: 'สมการชเรอดิงเงอร์และบ่อศักย์ลึกอนันต์', url: 'labs/3d-lab/modules/quantum/index.html', category: 'Virtual Lab' },
        { title: 'Blackbody Radiation 3D', desc: 'กฎของแพลงก์และการแผ่รังสีของวัตถุดำ', url: 'labs/3d-lab/modules/blackbody/index.html', category: 'Virtual Lab' },
        { title: 'Wave-Particle Duality (Double Slit)', desc: 'การแทรกสอดคลื่นสสารของเดอบรอยล์', url: 'labs/3d-lab/modules/duality/index.html', category: 'Virtual Lab' },
        { title: 'Radioactive Decay & Nuclear Lab', desc: 'ครึ่งชีวิต การสลายตัวแบบกัมมันตรังสี', url: 'labs/3d-lab/modules/nuclear/index.html', category: 'Virtual Lab' },
        { title: 'Cosmology & Hubble Redshift', desc: 'การขยายตัวของเอกภพและกฎของฮับเบิล', url: 'labs/3d-lab/modules/cosmology/index.html', category: 'Virtual Lab' },
        { title: 'ใบงานปฏิบัติการเสมือนจริง (Interactive Lab Worksheets)', desc: 'ปฏิบัติการที่ 1–6 ตาม มคอ.3 พร้อม AI ตรวจประเมิน', url: 'assessment/worksheets.html', category: 'Assessment' },
        { title: 'ชุดแบบทดสอบย่อยรายบท (Chapter Quizzes)', desc: 'แบบทดสอบย่อย 8 บทพร้อมเฉลยวิธีทำ', url: 'assessment/quizzes.html', category: 'Assessment' },
        { title: 'ระบบตัดเกรดอัตโนมัติ (TQF OBE Gradebook)', desc: 'คำนวณเกรด A–F ตามสัดส่วน มคอ.3 และรายงาน มคอ.5', url: 'assessment/gradebook.html', category: 'TQF / มคอ.' },
        { title: 'เอกสารคำสอนฉบับสมบูรณ์ 8 บท 201 หน้า (PDF)', desc: 'จัดทำตามเกณฑ์ ก.พ.อ. ๐๓ ระดับดีมาก', url: 'downloads/textbooks/textbook-4012920-complete.pdf', category: 'Textbook' },
        { title: 'ตำรา: ฟิสิกส์ยุคใหม่ จากควอนตัมสู่เอกภพ (PDF)', desc: 'ตำราฉบับสมบูรณ์พร้อมปก ผศ.ดร.ชีวะ ทัศนา', url: 'downloads/textbooks/modern-physics-quantum-to-cosmos.pdf', category: 'Textbook' },
        { title: 'ตำรา: Computational Modern Physics with AR/XR', desc: 'ตำราฟิสิกส์แผนใหม่เชิงคำนวณด้วย Python', url: 'downloads/textbooks/modern-physics-ar-xr-python.pdf', category: 'Textbook' },
        { title: 'มคอ.3 รายละเอียดของรายวิชา 4012920', desc: 'ประมวลการสอนและแผนการจัดการเรียนรู้', url: 'downloads/tqf/tqf3-4012920.docx', category: 'TQF / มคอ.' },
        { title: 'มคอ.5 รายงานผลการดำเนินการของรายวิชา', desc: 'การประเมินผลลัพธ์การเรียนรู้ OBE / TQF', url: 'downloads/tqf/tqf5-4012920.docx', category: 'TQF / มคอ.' },
        { title: 'คลังอินโฟกราฟิกความละเอียดสูง (25 ภาพ)', desc: 'แกลเลอรีภาพสรุปควอนตัม สัมพัทธภาพ ควาร์ก และเอกภพ', url: 'assets/infographics/index.html', category: 'Media' }
    ];

    const CATEGORY_LABELS = {
        lab: 'Virtual Lab',
        assessment: 'Assessment',
        book: 'Textbook',
        tqf: 'TQF / มคอ.',
        media: 'Media'
    };

    // Hydrate dynamically from data/catalog.json so new catalog cards appear in Cmd+K automatically
    function loadCatalogIndex() {
        fetch(SITE_BASE + 'data/catalog.json')
            .then(res => (res.ok ? res.json() : null))
            .then(data => {
                if (!data || !Array.isArray(data.cards)) return;
                const seen = new Set(searchItems.map(i => i.url));
                data.cards.forEach(card => {
                    const primaryAction = card.actions && card.actions[0];
                    if (!primaryAction || !primaryAction.url || seen.has(primaryAction.url)) return;
                    seen.add(primaryAction.url);
                    searchItems.push({
                        title: card.title,
                        desc: card.desc,
                        url: primaryAction.url,
                        category: CATEGORY_LABELS[card.category] || card.category
                    });
                });
            })
            .catch(() => { /* Keep built-in fallback index */ });
    }

    function initCommandPalette() {
        loadCatalogIndex();

        const backdrop = document.createElement('div');
        backdrop.className = 'cmd-modal-backdrop';
        backdrop.id = 'cmdPaletteModal';

        backdrop.innerHTML = `
            <div class="cmd-modal-box">
                <input type="text" class="cmd-search-input" id="cmdSearchInput" placeholder="พิมพ์ชื่อแล็บ ทฤษฎี หรือเอกสารที่ต้องการค้นหา... (กด Esc เพื่อปิด)" autocomplete="off">
                <ul class="cmd-results-list" id="cmdResultsList"></ul>
            </div>
        `;

        document.body.appendChild(backdrop);

        const input = document.getElementById('cmdSearchInput');
        const resultsList = document.getElementById('cmdResultsList');

        function renderResults(filterText = '') {
            resultsList.innerHTML = '';
            const query = filterText.toLowerCase().trim();

            const matches = searchItems.filter(item => {
                if (!query) return true;
                return item.title.toLowerCase().includes(query) ||
                       item.desc.toLowerCase().includes(query) ||
                       item.category.toLowerCase().includes(query);
            });

            if (matches.length === 0) {
                resultsList.innerHTML = '<li style="padding: 1.5rem; text-align: center; color: var(--text-muted);">ไม่พบรายการที่ตรงกับคำค้นหา</li>';
                return;
            }

            matches.slice(0, 8).forEach((item, idx) => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <a href="${SITE_BASE}${item.url}" class="cmd-result-item ${idx === 0 ? 'selected' : ''}">
                        <div>
                            <div style="font-weight: 600; font-size: 0.95rem;">${item.title}</div>
                            <div style="font-size: 0.8rem; color: var(--text-muted);">${item.desc}</div>
                        </div>
                        <span class="cmd-result-meta">${item.category}</span>
                    </a>
                `;
                resultsList.appendChild(li);
            });
        }

        window.openCommandPalette = function () {
            backdrop.classList.add('active');
            input.value = '';
            renderResults();
            setTimeout(() => input.focus(), 50);
        };

        window.closeCommandPalette = function () {
            backdrop.classList.remove('active');
        };

        input.addEventListener('input', (e) => renderResults(e.target.value));
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) window.closeCommandPalette();
        });

        window.addEventListener('keydown', (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                if (backdrop.classList.contains('active')) {
                    window.closeCommandPalette();
                } else {
                    window.openCommandPalette();
                }
            } else if (e.key === 'Escape' && backdrop.classList.contains('active')) {
                window.closeCommandPalette();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCommandPalette);
    } else {
        initCommandPalette();
    }
})();
