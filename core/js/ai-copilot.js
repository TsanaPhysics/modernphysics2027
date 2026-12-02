/**
 * PhARxAI Quantum Copilot & Socratic Tutor
 * Embedded AI Physics Assistant with Socratic Inquiry & Mathematical Solver
 * Modern Physics 2027 Architecture (Phase 4)
 */

(function (root) {
    'use strict';

    // Resolve site root relative to this script (.../core/js/ai-copilot.js)
    function resolveSiteBase() {
        const scripts = document.querySelectorAll('script[src*="ai-copilot.js"]');
        if (scripts.length > 0) {
            const src = scripts[scripts.length - 1].getAttribute('src') || '';
            const idx = src.indexOf('core/js/ai-copilot.js');
            if (idx !== -1) return src.slice(0, idx);
        }
        return '';
    }

    const SITE_BASE = resolveSiteBase();
    const COPILOT_API = SITE_BASE + 'api/copilot.php';
    let ollamaOnline = false;
    let activeModel = localStorage.getItem('mp2027_ollama_model') || '';
    const chatHistory = [];

    // Knowledge & Heuristic Socratic Engine
    const KNOWLEDGE_BASE = [
        {
            keywords: ['สัมพัทธภาพ', 'ยืด', 'เวลา', 'time dilation', 'gamma', 'ลอเรนซ์', 'มิวออน', 'มวลสัมพัทธภาพ', 'ความยาวหด'],
            socratic: 'ในทฤษฎีสัมพัทธภาพพิเศษ ช่วงเวลาแท้จริง ($t_0$) คือเวลาที่วัดในกรอบที่เหตุการณ์เกิด ณ ตำแหน่งเดิมเสมอ\n\n- ตัวคูณลอเรนซ์: $\\gamma = \\frac{1}{\\sqrt{1 - \\frac{v^2}{c^2}}}$\n- การยืดของเวลา: $\\Delta t = \\gamma \\Delta t_0$\n- การหดสั้นของความยาว: $L = \\frac{L_0}{\\gamma}$\n- มวลสัมพัทธภาพ: $m_{\\text{rel}} = \\gamma m_0$\n- พลังงานรวมสัมพัทธภาพ: $E = \\gamma m_0 c^2 = \\sqrt{(pc)^2 + (m_0 c^2)^2}$\n\n💡 คำถามชวนคิด: เมื่อยานอวกาศแล่นด้วยความเร็ว $v = 0.95c$ ผู้สังเกตบนโลกกับผู้สังเกตในยานอวกาศ ใครจะเห็นนาฬิกาของอีกฝ่ายเดินช้าลงกว่าปกติ? ลองวิเคราะห์จากสมการ $\\Delta t = \\gamma \\Delta t_0$'
        },
        {
            keywords: ['โฟโตอิเล็กทริก', 'ความเข้ม', 'ความถี่', 'photoelectric', 'หักเห', 'ฟังก์ชันงาน', 'work function', 'หยุดยั้ง'],
            socratic: 'ไอน์สไตน์เสนอว่าคลื่นแม่เหล็กไฟฟ้าประพฤติตัวเป็นกลุ่มก้อนพลังงานโฟตอนเดี่ยว:\n\n- พลังงานโฟตอน: $E = hf = \\frac{hc}{\\lambda}$\n- สมการโฟโตอิเล็กทริก: $K_{\\max} = hf - \\Phi$\n- ศักย์หยุดยั้ง: $e V_0 = K_{\\max} \\implies V_0 = \\left(\\frac{h}{e}\\right)f - \\frac{\\Phi}{e}$\n- ความถี่ขีดเริ่ม: $f_0 = \\frac{\\Phi}{h}$\n\n💡 คำถามชวนคิด: ถ้าโฟตอนหนึ่งตัวมีพลังงานไม่พอเอาชนะฟังก์ชันงาน ($\\Phi$) ของโลหะ แม้เราจะเพิ่มจำนวนโฟตอนเป็นล้านๆ ตัว (เพิ่มความเข้มแสง) จะมีอิเล็กตรอนหลุดออกมาได้หรือไม่? และพลังงานจลน์สูงสุด $K_{\\max}$ ขึ้นกับตัวแปรใด?'
        },
        {
            keywords: ['เดอบรอยล์', 'ความยาวคลื่น', 'de broglie', 'คลื่นสสาร', 'wavelength', 'โมเมนตัม'],
            socratic: 'เดอบรอยล์เสนอสมมติฐานทวิภาวะคลื่น-อนุภาค ว่าสสารทุกชนิดที่มีโมเมนตัม $p$ จะมีพฤติกรรมเป็นคลื่นด้วยความยาวคลื่นเดอบรอยล์:\n\n$$\\lambda = \\frac{h}{p} = \\frac{h}{mv}$$\n\n- สำหรับอนุภาคมีประจุที่เร่งผ่านความต่างศักย์ $\\Delta V$:\n$$p = \\sqrt{2 m_e e \\Delta V} \\implies \\lambda = \\frac{h}{\\sqrt{2 m_e e \\Delta V}}$$\n\n💡 คำถามชวนคิด: เมื่อเราเพิ่มความต่างศักย์เร่งให้สูงขึ้น ความยาวคลื่นเดอบรอยล์จะยาวขึ้นหรือสั้นลง? และจะส่งผลต่อการเลี้ยวเบนผ่านระนาบผลึก ($2d\\sin\\theta = m\\lambda$) อย่างไร?'
        },
        {
            keywords: ['ชเรอดิงเงอร์', 'บ่อศักย์', 'schrodinger', 'ฟังก์ชันคลื่น', 'wavefunction', 'ควอนตัม', 'quantum'],
            socratic: 'กลศาสตร์ควอนตัมอธิบายสถานะของอนุภาคด้วยสมการชเรอดิงเงอร์:\n\n$$-\\frac{\\hbar^2}{2m} \\frac{d^2 \\psi(x)}{dx^2} + V(x)\\psi(x) = E \\psi(x)$$\n\n- ความหนาแน่นความน่าจะเป็น: $P(x)dx = |\\psi(x)|^2 dx$\n- ระดับพลังงานในบ่อศักย์อนันต์ 1 มิติ (กว้าง $L$):\n$$E_n = \\frac{n^2 h^2}{8mL^2} = \\frac{n^2 \\pi^2 \\hbar^2}{2mL^2}, \\quad n = 1, 2, 3, \\dots$$\n\n💡 คำถามชวนคิด: ที่สถานะพื้น ($n = 1$) โอกาสพบอนุภาคอยู่กึ่งกลางบ่อมีค่าสูงสุด แต่ทำไมที่สถานะ $n = 2$ กึ่งกลางบ่อจึงเป็นจุดบัพ (Node) ที่มี $|\\psi(L/2)|^2 = 0$ พอดี?'
        },
        {
            keywords: ['ไฮโดรเจน', 'บอร์', 'bohr', 'สเปกตรัม', 'balmer', 'lyman', 'ชั้นพลังงาน', 'ริดเบิร์ก'],
            socratic: 'แบบจำลองอะตอมไฮโดรเจนของบอร์ระบุว่าโมเมนตัมเชิงมุมของอิเล็กตรอนถูกควอนไทซ์:\n\n- โมเมนตัมเชิงมุม: $L = m v r = n\\hbar = \\frac{nh}{2\\pi}$\n- รัศมีวงโคจร: $r_n = n^2 a_0 \\approx n^2 (0.0529\\text{ nm})$\n- พลังงานในแต่ละชั้น: $E_n = -\\frac{13.6}{n^2}\\text{ eV}$\n- สูตรของริดเบิร์กสำหรับการแผ่รังสี:\n$$\\frac{1}{\\lambda} = R_H \\left(\\frac{1}{n_f^2} - \\frac{1}{n_i^2}\\right)$$\n\n💡 คำถามชวนคิด: เมื่ออิเล็กตรอนตกจาก $n = 4$ ลงมา $n = 2$ โฟตอนที่ปล่อยออกมาจะอยู่ในช่วงแสงมองเห็นได้ (อนุกรมบาลเมอร์ เส้น $H_\\beta$) มีพลังงาน $\\Delta E = 13.6 \\left(\\frac{1}{4} - \\frac{1}{16}\\right) = 2.55\\text{ eV}$ หรือไม่?'
        },
        {
            keywords: ['ควาร์ก', 'quark', 'ฮัดรอน', 'hadron', 'แฮดรอน', 'อนุภาค', 'แบริออน', 'มีซอน'],
            socratic: 'แบบจำลองมาตรฐาน (Standard Model) จำแนกอนุภาคสสารเป็นควาร์ก 6 กลิ่น ($u, d, c, s, t, b$):\n\n- โปรตอน ($p$): $uud \\implies Q = +\\frac{2}{3} + \\frac{2}{3} - \\frac{1}{3} = +1e$\n- นิวตรอน ($n$): $udd \\implies Q = +\\frac{2}{3} - \\frac{1}{3} - \\frac{1}{3} = 0$\n- กฎการอนุรักษ์: ในปฏิกิริยานิวเคลียร์เข้ม ประจุไฟฟ้า ($Q$) และเลขแบริออน ($B$) ต้องอนุรักษ์เสมอ\n\n💡 คำถามชวนคิด: ทำไมโปรตอนเดี่ยวจึงเป็นแบริออนเพียงชนิดเดียวที่เสถียร ไม่สลายตัวตามธรรมชาติในระยะเวลาของเอกภพ?'
        },
        {
            keywords: ['เอกภพ', 'ฮับเบิล', 'hubble', 'เลื่อนทางแดง', 'redshift', 'จักรวาล', 'cosmology', 'บิกแบง'],
            socratic: 'จักรวาลวิทยาเชิงสัมพัทธภาพและการขยายตัวของเอกภพ:\n\n- กฎของฮับเบิล-เลอแมทร์: $v = H_0 d$\n- การเลื่อนทางแดงของจักรวาล: $z = \\frac{\\lambda_{\\text{obs}} - \\lambda_{\\text{emit}}}{\\lambda_{\\text{emit}}} = \\frac{a(t_0)}{a(t_{\\text{emit}})} - 1$\n- ความหนาแน่นวิกฤต: $\\rho_c = \\frac{3 H_0^2}{8\\pi G}$\n\n💡 คำถามชวนคิด: การเลื่อนทางแดงของดาราจักรไกลโพ้น ไม่ใช่การเคลื่อนที่ผ่านอวกาศธรรมดา แต่เป็นผลจากการยืดขยายของ "เนื้อกาล-อวกาศ" (Fabric of Spacetime) ขณะที่คลื่นแสงเดินทางผ่าน'
        }
    ];

    // Build Floating UI Component
    function initAICopilot() {
        if (document.getElementById('aiCopilotContainer')) return;

        const container = document.createElement('div');
        container.id = 'aiCopilotContainer';
        container.innerHTML = `
            <!-- Floating Orb Trigger Button -->
            <button id="aiCopilotTrigger" class="ai-orb-btn" title="คลิกเพื่อปรึกษา PhARxAI Quantum Socratic Copilot">
                <span class="ai-orb-glow"></span>
                <span class="ai-orb-icon">⚛️</span>
                <span class="ai-orb-text">AI Socratic Tutor</span>
            </button>

            <!-- Interactive HUD Panel -->
            <div id="aiCopilotPanel" class="ai-hud-panel">
                <div class="ai-hud-header">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="font-size: 1.3rem;">⚛️</span>
                        <div>
                            <div style="font-family: var(--font-heading); font-size: 0.95rem; font-weight: 700; color: #fff;">PhARxAI Quantum Copilot</div>
                            <div style="display:flex; align-items:center; gap:6px; margin-top:2px;">
                                <span id="aiEngineStatus" style="font-size: 0.72rem; color: #fbbf24;">⏳ กำลังเชื่อม Ollama...</span>
                                <select id="aiModelSelect" style="display:none; background:rgba(15,23,42,0.9); color:#38bdf8; border:1px solid rgba(56,189,248,0.35); border-radius:4px; font-size:0.7rem; padding:1px 4px; max-width:135px;"></select>
                            </div>
                        </div>
                    </div>
                    <div style="display: flex; gap: 6px;">
                        <button id="aiVoiceToggleBtn" class="ai-icon-btn" title="เปิด/ปิด เสียงบรรยาย">🔊</button>
                        <button id="aiCloseBtn" class="ai-icon-btn" title="ย่อหน้าต่าง">✕</button>
                    </div>
                </div>

                <!-- Quick Action Chips -->
                <div class="ai-quick-chips">
                    <button class="ai-chip" onclick="QuantumCopilot.ask('ขอแนวคิดและสูตรคำนวณการยืดของเวลาในสัมพัทธภาพ')">🚀 ยืดของเวลา</button>
                    <button class="ai-chip" onclick="QuantumCopilot.ask('อธิบายปรากฏการณ์โฟโตอิเล็กทริกและฟังก์ชันงาน')">💡 โฟโตอิเล็กทริก</button>
                    <button class="ai-chip" onclick="QuantumCopilot.ask('คำนวณความยาวคลื่นเดอบรอยล์ของอิเล็กตรอน')">🌊 คลื่นเดอบรอยล์</button>
                    <button class="ai-chip" onclick="QuantumCopilot.ask('ช่วยอธิบายบ่อศักย์ลึกอนันต์ของชเรอดิงเงอร์')">⚛️ บ่อศักย์ควอนตัม</button>
                </div>

                <!-- Message Stream Area -->
                <div id="aiMessageStream" class="ai-message-stream">
                    <div class="ai-msg ai-bot">
                        <div class="ai-avatar">⚛️</div>
                        <div class="ai-bubble">
                            สวัสดีครับ! ผมคือ <strong>PhARxAI Quantum Copilot</strong> ติวเตอร์ผู้ช่วยฟิสิกส์ยุคใหม่ มีข้อสงสัยเกี่ยวกับสูตร การทดลอง 3D หรือต้องการคำใบ้แนวคิดสำหรับทำโจทย์ข้อไหน ถามได้เลยครับ!
                        </div>
                    </div>
                </div>

                <!-- Input Footer -->
                <div class="ai-hud-footer">
                    <input type="text" id="aiInputText" placeholder="พิมพ์คำถามฟิสิกส์ หรือตัวแปรที่ต้องการคำนวณ..." autocomplete="off">
                    <button id="aiSendBtn" class="ai-send-btn">
                        <span>ส่ง</span>
                        <span>↗</span>
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(container);

        // Inject Styles for Copilot HUD
        const style = document.createElement('style');
        style.innerHTML = `
            #aiCopilotContainer {
                position: fixed;
                bottom: 24px;
                right: 24px;
                z-index: 99999;
                font-family: var(--font-ui, 'Sarabun', sans-serif);
            }

            .ai-orb-btn {
                background: linear-gradient(135deg, rgba(14, 20, 34, 0.95), rgba(7, 9, 14, 0.98));
                border: 1px solid var(--accent-cyan, #38bdf8);
                color: #ffffff;
                padding: 10px 18px;
                border-radius: 999px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5), 0 0 20px rgba(56, 189, 248, 0.3);
                transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
                position: relative;
            }

            .ai-orb-btn:hover {
                transform: translateY(-3px) scale(1.03);
                box-shadow: 0 15px 35px rgba(56, 189, 248, 0.45);
            }

            .ai-orb-icon {
                font-size: 1.25rem;
                animation: spinSlow 12s linear infinite;
            }

            @keyframes spinSlow {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }

            .ai-orb-text {
                font-family: var(--font-heading, 'Chakra Petch', sans-serif);
                font-size: 0.92rem;
                font-weight: 600;
                letter-spacing: 0.3px;
            }

            .ai-hud-panel {
                position: absolute;
                bottom: 60px;
                right: 0;
                width: 400px;
                height: 520px;
                background: rgba(11, 16, 28, 0.96);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(56, 189, 248, 0.35);
                border-radius: 18px;
                box-shadow: 0 25px 60px rgba(0, 0, 0, 0.7);
                display: flex;
                flex-direction: column;
                overflow: hidden;
                transform: translateY(20px) scale(0.95);
                opacity: 0;
                pointer-events: none;
                transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
            }

            .ai-hud-panel.open {
                transform: translateY(0) scale(1);
                opacity: 1;
                pointer-events: auto;
            }

            .ai-hud-header {
                padding: 12px 16px;
                background: rgba(255, 255, 255, 0.04);
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            .ai-icon-btn {
                background: rgba(255, 255, 255, 0.08);
                border: 1px solid rgba(255, 255, 255, 0.1);
                color: #cbd5e1;
                width: 28px;
                height: 28px;
                border-radius: 6px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.85rem;
                transition: background 0.2s;
            }

            .ai-icon-btn:hover {
                background: rgba(255, 255, 255, 0.18);
                color: #fff;
            }

            .ai-quick-chips {
                padding: 8px 12px;
                display: flex;
                gap: 6px;
                overflow-x: auto;
                scrollbar-width: none;
                border-bottom: 1px solid rgba(255, 255, 255, 0.04);
            }

            .ai-quick-chips::-webkit-scrollbar { display: none; }

            .ai-chip {
                background: rgba(56, 189, 248, 0.08);
                border: 1px solid rgba(56, 189, 248, 0.2);
                color: var(--accent-cyan, #38bdf8);
                padding: 4px 10px;
                border-radius: 999px;
                font-size: 0.75rem;
                cursor: pointer;
                white-space: nowrap;
                transition: all 0.2s;
            }

            .ai-chip:hover {
                background: rgba(56, 189, 248, 0.2);
                border-color: var(--accent-cyan, #38bdf8);
            }

            .ai-message-stream {
                flex-grow: 1;
                padding: 14px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 12px;
            }

            .ai-msg {
                display: flex;
                gap: 10px;
                align-items: flex-start;
            }

            .ai-msg.ai-user {
                flex-direction: row-reverse;
            }

            .ai-avatar {
                width: 30px;
                height: 30px;
                border-radius: 50%;
                background: rgba(56, 189, 248, 0.15);
                border: 1px solid rgba(56, 189, 248, 0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.9rem;
                flex-shrink: 0;
            }

            .ai-bubble {
                max-width: 80%;
                padding: 10px 14px;
                border-radius: 12px;
                font-size: 0.88rem;
                line-height: 1.5;
            }

            .ai-bot .ai-bubble {
                background: rgba(255, 255, 255, 0.06);
                border: 1px solid rgba(255, 255, 255, 0.08);
                color: #f1f5f9;
                border-top-left-radius: 2px;
            }

            .ai-user .ai-bubble {
                background: linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(59, 130, 246, 0.25));
                border: 1px solid rgba(56, 189, 248, 0.4);
                color: #ffffff;
                border-top-right-radius: 2px;
            }

            .ai-hud-footer {
                padding: 10px 12px;
                background: rgba(0, 0, 0, 0.3);
                border-top: 1px solid rgba(255, 255, 255, 0.08);
                display: flex;
                gap: 8px;
            }

            .ai-hud-footer input {
                flex-grow: 1;
                background: rgba(255, 255, 255, 0.06);
                border: 1px solid rgba(255, 255, 255, 0.15);
                border-radius: 8px;
                padding: 8px 12px;
                color: #ffffff;
                font-size: 0.88rem;
                outline: none;
            }

            .ai-hud-footer input:focus {
                border-color: var(--accent-cyan, #38bdf8);
            }

            .ai-send-btn {
                background: linear-gradient(135deg, var(--accent-cyan, #38bdf8), #3b82f6);
                color: #07090e;
                font-weight: 600;
                border: none;
                padding: 0 14px;
                border-radius: 8px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 4px;
                transition: opacity 0.2s;
            }

            .ai-send-btn:hover {
                opacity: 0.9;
            }
        `;
        document.head.appendChild(style);

        // Bind events
        const trigger = document.getElementById('aiCopilotTrigger');
        const panel = document.getElementById('aiCopilotPanel');
        const closeBtn = document.getElementById('aiCloseBtn');
        const sendBtn = document.getElementById('aiSendBtn');
        const input = document.getElementById('aiInputText');
        const voiceBtn = document.getElementById('aiVoiceToggleBtn');

        let voiceEnabled = false;

        trigger.addEventListener('click', () => {
            panel.classList.toggle('open');
            if (panel.classList.contains('open')) {
                input.focus();
                if (window.QuantumAudio) QuantumAudio.playTick(900);
            }
        });

        closeBtn.addEventListener('click', () => {
            panel.classList.remove('open');
        });

        voiceBtn.addEventListener('click', () => {
            voiceEnabled = !voiceEnabled;
            voiceBtn.style.color = voiceEnabled ? '#34d399' : '#cbd5e1';
            voiceBtn.innerText = voiceEnabled ? '🔊' : '🔈';
        });

        sendBtn.addEventListener('click', () => {
            const query = input.value.trim();
            if (query) {
                QuantumCopilot.ask(query);
                input.value = '';
            }
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                sendBtn.click();
            }
        });

        // Probe Local Ollama via api/copilot.php?action=models
        const statusEl = document.getElementById('aiEngineStatus');
        const modelSel = document.getElementById('aiModelSelect');
        if (modelSel) {
            modelSel.addEventListener('change', () => {
                activeModel = modelSel.value;
                localStorage.setItem('mp2027_ollama_model', activeModel);
            });
        }

        fetch(COPILOT_API + '?action=models')
            .then(r => r.ok ? r.json() : null)
            .then(data => {
                if (data && data.online && Array.isArray(data.models) && data.models.length > 0) {
                    ollamaOnline = true;
                    const names = data.models.map(m => m.name);
                    if (!activeModel || !names.includes(activeModel)) {
                        activeModel = data.default_model || names[0];
                    }
                    if (statusEl) {
                        statusEl.textContent = '🟢 Ollama Live';
                        statusEl.style.color = '#34d399';
                    }
                    if (modelSel) {
                        modelSel.innerHTML = data.models.map(m =>
                            `<option value="${m.name}" ${m.name === activeModel ? 'selected' : ''}>${m.name} (${m.size_gb}GB)</option>`
                        ).join('');
                        modelSel.style.display = 'inline-block';
                    }
                } else {
                    if (statusEl) {
                        statusEl.textContent = '🟡 Offline Socratic Mode';
                        statusEl.style.color = '#fbbf24';
                    }
                }
            })
            .catch(() => {
                if (statusEl) {
                    statusEl.textContent = '🟡 Offline Socratic Mode';
                    statusEl.style.color = '#fbbf24';
                }
            });
    }

    function formatCopilotHtml(text) {
        return String(text || '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '<code style="background:rgba(56,189,248,0.15);padding:1px 4px;border-radius:4px;">$1</code>')
            .replace(/\n/g, '<br>');
    }

    // Response generator (Ollama Live LLM + Offline Socratic Fallback)
    const QuantumCopilot = {
        ask: async function (userText) {
            const stream = document.getElementById('aiMessageStream');
            const panel = document.getElementById('aiCopilotPanel');
            if (panel && !panel.classList.contains('open')) {
                panel.classList.add('open');
            }

            // Append User message safely
            const uDiv = document.createElement('div');
            uDiv.className = 'ai-msg ai-user';
            uDiv.innerHTML = `<div class="ai-bubble">${formatCopilotHtml(userText)}</div>`;
            stream.appendChild(uDiv);
            stream.scrollTop = stream.scrollHeight;

            if (window.QuantumAudio) QuantumAudio.playTick(700);

            // Show typing indicator
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'ai-msg ai-bot';
            loadingDiv.innerHTML = `
                <div class="ai-avatar">⚛️</div>
                <div class="ai-bubble" style="opacity:0.75;">${ollamaOnline ? `กำลังประมวลผลด้วย ${activeModel}...` : 'กำลังวิเคราะห์แนวคิด...'}</div>
            `;
            stream.appendChild(loadingDiv);
            stream.scrollTop = stream.scrollHeight;

            let reply = '';
            let usedEngine = 'offline';

            if (ollamaOnline) {
                try {
                    const res = await fetch(COPILOT_API, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            message: userText,
                            model: activeModel,
                            history: chatHistory.slice(-6),
                            context: {
                                pageTitle: document.title,
                                path: window.location.pathname,
                                parameters: window.MP_LAB_CONTEXT || null
                            }
                        })
                    });
                    const data = await res.json();
                    if (res.ok && data && data.success && data.reply) {
                        reply = data.reply;
                        usedEngine = `ollama (${data.model})`;
                    }
                } catch (err) {
                    console.warn('Ollama fallback to offline Socratic engine:', err);
                }
            }

            if (!reply) {
                reply = this.generateResponse(userText);
            }

            chatHistory.push({ role: 'user', content: userText });
            chatHistory.push({ role: 'assistant', content: reply });

            loadingDiv.innerHTML = `
                <div class="ai-avatar">⚛️</div>
                <div class="ai-bubble">
                    ${formatCopilotHtml(reply)}
                    <div style="margin-top:6px; font-size:0.68rem; opacity:0.55; font-family:var(--font-mono);">${usedEngine === 'offline' ? 'Offline Socratic Engine' : '⚡ ' + usedEngine}</div>
                </div>
            `;
            stream.scrollTop = stream.scrollHeight;

            if (window.LabShell && LabShell.renderMath) {
                LabShell.renderMath(loadingDiv);
            } else if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([loadingDiv]);
            }

            if (window.QuantumAudio) QuantumAudio.playEmission(6);

            // Speech Synthesis
            if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined') {
                const voiceBtn = document.getElementById('aiVoiceToggleBtn');
                if (voiceBtn && voiceBtn.style.color === 'rgb(52, 211, 153)') {
                    let cleanText = reply
                        .replace(/\$\$[\s\S]*?\$\$/g, 'สมการคณิตศาสตร์')
                        .replace(/\$([^$]+)\$/g, '$1')
                        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 หารด้วย $2')
                        .replace(/\\sqrt\{([^}]+)\}/g, 'รากที่สองของ $1')
                        .replace(/\\(gamma|lambda|Delta|Phi|hbar|text|max|approx|implies)/g, ' ')
                        .replace(/[_^{}\\]/g, '')
                        .replace(/[#*💡📐🚀⚡⚛️-]/g, '');
                    const utter = new SpeechSynthesisUtterance(cleanText);
                    utter.lang = 'th-TH';
                    window.speechSynthesis.speak(utter);
                }
            }
        },

        generateResponse: function (text) {
            const lower = text.toLowerCase();

            // Match knowledge base
            for (const item of KNOWLEDGE_BASE) {
                if (item.keywords.some(k => lower.includes(k))) {
                    return item.socratic;
                }
            }

            // Calculation helper checks
            if (lower.includes('คำนวณ') || lower.includes('หาค่า') || lower.includes('เท่าไร')) {
                return '📐 **ระบบช่วยคิดคำนวณฟิสิกส์ยุคใหม่:**\nคุณสามารถระบุตัวแปร เช่น ความเร็วสัมพัทธ์ v (เช่น 0.8c), ความยาวคลื่นแสง λ (เช่น 400 nm) หรือความต่างศักย์เร่ง V (เช่น 100 V) เพื่อให้ผมคำนวณและแจกแจงขั้นตอนวิธีทำทีละขั้นตอนได้ครับ';
            }

            return '💡 **คำแนะนำการเรียนรู้ฟิสิกส์ยุคใหม่:**\nปรากฏการณ์ในระดับอะตอมและความเร็วสูงมักขัดกับสัญชาตญาณในชีวิตประจำวัน ลองเปิด **3D Virtual Lab** ในเมนูด้านบน แล้วปรับสเกลตัวแปรเพื่อสังเกตการเปลี่ยนแปลง หรือลองถามเกี่ยวกับ "สัมพัทธภาพ", "โฟโตอิเล็กทริก", "เดอบรอยล์", "ชเรอดิงเงอร์", หรือ "ไฮโดรเจน" ได้เลยครับ!';
        }
    };

    root.QuantumCopilot = QuantumCopilot;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAICopilot);
    } else {
        initAICopilot();
    }
})(typeof window !== 'undefined' ? window : this);

