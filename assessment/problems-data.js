/**
 * Modern Physics 2027 — 40 Interactive Parametric Physics Problems (8 Chapters × 5 Problems)
 * Every problem supports live adjustable parameters, randomization, answer checking,
 * and real-time step-by-step P-S-C-T derivations.
 */
(function (root) {
    'use strict';

    const C = 2.99792458e8;
    const H = 6.62607015e-34;
    const HBAR = 1.054571817e-34;
    const QE = 1.602176634e-19;
    const ME = 9.1093837015e-31;
    const HC_EV_NM = 1239.841984;
    const RH = 1.0967758e7;
    const MU_B_EV = 5.7883818e-5;
    const KB_EV = 8.617333262e-5;
    const LAM_C_PM = 2.426310238;

    const CHAPTERS = [
        {
            ch: 1, name: 'บทที่ 1: ทฤษฎีสัมพัทธภาพพิเศษ', short: 'บทที่ 1 สัมพัทธภาพ',
            problems: [
                {
                    id: '1-1', title: 'ข้อ 1.1 การยืดของเวลา (Time Dilation & อนุภาคมิวออน)',
                    prompt: p => `อนุภาคหรือนาฬิกาแสงมีช่วงเวลาแท้จริง $t_0 = ${p.t0}\\ \\mu\\text{s}$ เคลื่อนที่ผ่านผู้สังเกตบนโลกด้วยอัตราเร็ว $v = ${p.beta}c$ จงหาแฟกเตอร์ลอเรนตซ์ $\\gamma$ และช่วงเวลาที่ผู้สังเกตบนโลกวัดได้ ($t$)`,
                    params: [
                        { key: 't0', label: 'เวลาแท้จริง t₀ (μs)', min: 0.5, max: 10.0, step: 0.1, def: 2.2 },
                        { key: 'beta', label: 'อัตราเร็ว v/c', min: 0.10, max: 0.99, step: 0.01, def: 0.80 }
                    ],
                    solve: p => {
                        const g = 1 / Math.sqrt(1 - p.beta * p.beta);
                        const t = g * p.t0;
                        return {
                            ans: +t.toFixed(3), unit: 'μs', ansLabel: 'ช่วงเวลาที่วัดได้ t (μs)',
                            steps: [
                                `1. คำนวณแฟกเตอร์ลอเรนตซ์: $\\gamma = \\dfrac{1}{\\sqrt{1 - (${p.beta})^2}} = \\dfrac{1}{${Math.sqrt(1 - p.beta * p.beta).toFixed(4)}} = \\mathbf{${g.toFixed(4)}}$`,
                                `2. แทนค่าในสมการการยืดของเวลา: $t = \\gamma t_0 = (${g.toFixed(4)})(${p.t0}\\ \\mu\\text{s})$`,
                                `3. คำตอบสุทธิ: $t = \\mathbf{${t.toFixed(3)}\\ \\mu\\text{s}}$ (เดินช้ากว่าบนโลก ${(g).toFixed(2)} เท่า)`
                            ]
                        };
                    }
                },
                {
                    id: '1-2', title: 'ข้อ 1.2 การหดสั้นของความยาว (Length Contraction)',
                    prompt: p => `ยานอวกาศมีความยาวแท้จริงขณะอยู่นิ่ง $L_0 = ${p.L0}\\text{ m}$ บินผ่านสถานีอวกาศด้วยอัตราเร็ว $v = ${p.beta}c$ ตามแนวความยาวของยาน จงหาความยาว $L$ ที่สถานีอวกาศวัดได้`,
                    params: [
                        { key: 'L0', label: 'ความยาวแท้จริง L₀ (m)', min: 10, max: 200, step: 5, def: 100 },
                        { key: 'beta', label: 'อัตราเร็ว v/c', min: 0.10, max: 0.99, step: 0.01, def: 0.60 }
                    ],
                    solve: p => {
                        const fac = Math.sqrt(1 - p.beta * p.beta);
                        const g = 1 / fac;
                        const L = p.L0 * fac;
                        return {
                            ans: +L.toFixed(2), unit: 'm', ansLabel: 'ความยาวหดสั้น L (m)',
                            steps: [
                                `1. หาค่า $\\sqrt{1 - v^2/c^2} = \\sqrt{1 - (${p.beta})^2} = \\mathbf{${fac.toFixed(4)}}$ (หรือ $\\gamma = ${g.toFixed(3)}$)`,
                                `2. แทนค่าในสมการหดสั้นความยาว: $L = L_0\\sqrt{1 - v^2/c^2} = (${p.L0})(${fac.toFixed(4)})$`,
                                `3. คำตอบสุทธิ: $L = \\mathbf{${L.toFixed(2)}\\text{ m}}$ (หดสั้นลง ${((1 - fac) * 100).toFixed(1)}\\%)`
                            ]
                        };
                    }
                },
                {
                    id: '1-3', title: 'ข้อ 1.3 การรวมความเร็วสัมพัทธภาพ (Velocity Addition)',
                    prompt: p => `ยานแม่เคลื่อนที่ออกจากโลกด้วยอัตราเร็ว $v = ${p.v}c$ แล้วยิงกระสวยไปข้างหน้าด้วยอัตราเร็ว $u' = ${p.up}c$ เทียบกับยานแม่ จงหาอัตราเร็วของกระสวย $u$ (ในหน่วย $c$) ที่ผู้สังเกตบนโลกวัดได้`,
                    params: [
                        { key: 'v', label: 'อัตราเร็วยานแม่ v/c', min: 0.10, max: 0.95, step: 0.05, def: 0.60 },
                        { key: 'up', label: "อัตราเร็วกระสวย u'/c", min: 0.10, max: 0.95, step: 0.05, def: 0.70 }
                    ],
                    solve: p => {
                        const u = (p.up + p.v) / (1 + p.up * p.v);
                        return {
                            ans: +u.toFixed(4), unit: 'c', ansLabel: 'อัตราเร็วสัมพัทธ์ u/c',
                            steps: [
                                `1. ถ้าใช้กลศาสตร์นิวตันจะได้ $u_{\\text{classic}} = ${p.v}c + ${p.up}c = ${(p.v + p.up).toFixed(2)}c$ (อาจเกิน $c$!)`,
                                `2. ใช้สูตรรวมความเร็วสัมพัทธภาพ: $u = \\dfrac{u' + v}{1 + u'v/c^2} = \\dfrac{${p.up} + ${p.v}}{1 + (${p.up})(${p.v})}c$`,
                                `3. คำตอบสุทธิ: $u = \\dfrac{${(p.up + p.v).toFixed(2)}}{${(1 + p.up * p.v).toFixed(4)}}c = \\mathbf{${u.toFixed(4)}c}$ (น้อยกว่า $c$ เสมอ)`
                            ]
                        };
                    }
                },
                {
                    id: '1-4', title: 'ข้อ 1.4 ปรากฏการณ์ดอปเพลอร์สัมพัทธภาพ (Optical Doppler)',
                    prompt: p => `แหล่งกำเนิดแสงปล่อยคลื่นความยาวคลื่นอ้างอิง $\\lambda_0 = ${p.lam0}\\text{ nm}$ เคลื่อนที่${p.dir > 0 ? 'หนีออกจากผู้สังเกต (Redshift)' : 'เข้าหาผู้สังเกต (Blueshift)'} ด้วยอัตราเร็ว $v = ${p.beta}c$ จงหาความยาวคลื่นที่สังเกตได้ $\\lambda_{\\text{obs}}$`,
                    params: [
                        { key: 'lam0', label: 'ความยาวคลื่นอ้างอิง λ₀ (nm)', min: 400, max: 700, step: 5, def: 550 },
                        { key: 'beta', label: 'อัตราเร็ว v/c', min: 0.05, max: 0.80, step: 0.05, def: 0.20 },
                        { key: 'dir', label: 'ทิศทาง (+1 หนีออก / -1 เข้าหา)', min: -1, max: 1, step: 2, def: 1 }
                    ],
                    solve: p => {
                        const ratio = p.dir > 0 ? Math.sqrt((1 + p.beta) / (1 - p.beta)) : Math.sqrt((1 - p.beta) / (1 + p.beta));
                        const lobs = p.lam0 * ratio;
                        const z = (lobs - p.lam0) / p.lam0;
                        return {
                            ans: +lobs.toFixed(1), unit: 'nm', ansLabel: 'ความยาวคลื่นที่สังเกตได้ λ_obs (nm)',
                            steps: [
                                `1. เลือกสูตรดอปเพลอร์ตามยาว: $\\lambda_{\\text{obs}} = \\lambda_0\\sqrt{\\dfrac{1 ${p.dir > 0 ? '+' : '-'} \\beta}{1 ${p.dir > 0 ? '-' : '+'} \\beta}}$`,
                                `2. แทนค่า $\\beta = ${p.beta}$: ตัวคูณดอปเพลอร์ $= ${ratio.toFixed(4)}$`,
                                `3. คำตอบสุทธิ: $\\lambda_{\\text{obs}} = (${p.lam0})(${ratio.toFixed(4)}) = \\mathbf{${lobs.toFixed(1)}\\text{ nm}}$ (Redshift $z = ${z >= 0 ? '+' : ''}${z.toFixed(3)}$)`
                            ]
                        };
                    }
                },
                {
                    id: '1-5', title: 'ข้อ 1.5 พลังงานจลน์และพลังงานรวมสัมพัทธภาพ (E = γmc²)',
                    prompt: p => `อิเล็กตรอน (พลังงานนิ่ง $E_0 = m_e c^2 = ${p.e0}\\text{ MeV}$) ถูกเร่งจนมีอัตราเร็ว $v = ${p.beta}c$ จงหาพลังงานจลน์สัมพัทธภาพ $K$ (MeV)`,
                    params: [
                        { key: 'e0', label: 'พลังงานนิ่ง E₀ (MeV) [e⁻=0.511]', min: 0.511, max: 10.0, step: 0.5, def: 0.511 },
                        { key: 'beta', label: 'อัตราเร็ว v/c', min: 0.10, max: 0.99, step: 0.01, def: 0.80 }
                    ],
                    solve: p => {
                        const g = 1 / Math.sqrt(1 - p.beta * p.beta);
                        const E = g * p.e0;
                        const K = (g - 1) * p.e0;
                        return {
                            ans: +K.toFixed(3), unit: 'MeV', ansLabel: 'พลังงานจลน์สัมพัทธภาพ K (MeV)',
                            steps: [
                                `1. คำนวณ $\\gamma = 1/\\sqrt{1 - (${p.beta})^2} = \\mathbf{${g.toFixed(4)}}$`,
                                `2. พลังงานรวม $E = \\gamma E_0 = (${g.toFixed(4)})(${p.e0}) = ${E.toFixed(3)}\\text{ MeV}$`,
                                `3. พลังงานจลน์ $K = (\\gamma - 1)E_0 = (${(g - 1).toFixed(4)})(${p.e0}) = \\mathbf{${K.toFixed(3)}\\text{ MeV}}$`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 2, name: 'บทที่ 2: ควอนตัมของรังสีและทวิภาวะคลื่น–อนุภาค', short: 'บทที่ 2 ควอนตัมรังสี',
            problems: [
                {
                    id: '2-1', title: 'ข้อ 2.1 กฎการกระจัดของวีน (Wien\'s Displacement Law)',
                    prompt: p => `เตาหลอมวัตถุดำหรือผิวดาวฤกษ์มีอุณหภูมิสัมบูรณ์ $T = ${p.T}\\text{ K}$ จงหาความยาวคลื่นที่ความเข้มการแผ่รังสีสูงสุด $\\lambda_{\\max}$ (nm)`,
                    params: [
                        { key: 'T', label: 'อุณหภูมิวัตถุดำ T (K)', min: 1500, max: 12000, step: 250, def: 5800 }
                    ],
                    solve: p => {
                        const lm = 2.8977719e6 / p.T;
                        const region = lm < 380 ? 'อัลตราไวโอเลต (UV)' : (lm <= 750 ? 'แสงที่ตามองเห็น (Visible)' : 'อินฟราเรด (IR)');
                        return {
                            ans: +lm.toFixed(1), unit: 'nm', ansLabel: 'ความยาวคลื่นยอดสเปกตรัม λ_max (nm)',
                            steps: [
                                `1. ใช้กฎการกระจัดของวีน: $\\lambda_{\\max} T = b = 2.898 \\times 10^{-3}\\text{ m}\\cdot\\text{K}$`,
                                `2. แทนค่า: $\\lambda_{\\max} = \\dfrac{2.898 \\times 10^6\\text{ nm}\\cdot\\text{K}}{${p.T}\\text{ K}}$`,
                                `3. คำตอบสุทธิ: $\\lambda_{\\max} = \\mathbf{${lm.toFixed(1)}\\text{ nm}}$ (อยู่ในย่าน${region})`
                            ]
                        };
                    }
                },
                {
                    id: '2-2', title: 'ข้อ 2.2 ปรากฏการณ์โฟโตอิเล็กทริก (Photoelectric Effect)',
                    prompt: p => `ฉายแสงความยาวคลื่น $\\lambda = ${p.lam}\\text{ nm}$ ลงบนผิวโลหะที่มีฟังก์ชันงาน $\\Phi = ${p.phi}\\text{ eV}$ จงหาศักย์หยุดยั้ง $V_s$ (V) (ตอบ 0 หากอิเล็กตรอนไม่หลุด)`,
                    params: [
                        { key: 'lam', label: 'ความยาวคลื่นแสง λ (nm)', min: 200, max: 650, step: 10, def: 350 },
                        { key: 'phi', label: 'ฟังก์ชันงาน Φ (eV)', min: 1.8, max: 5.0, step: 0.1, def: 2.36 }
                    ],
                    solve: p => {
                        const E = HC_EV_NM / p.lam;
                        const vs = Math.max(0, E - p.phi);
                        return {
                            ans: +vs.toFixed(2), unit: 'V', ansLabel: 'ศักย์หยุดยั้ง V_s (V)',
                            steps: [
                                `1. พลังงานโฟตอน $E = \\dfrac{hc}{\\lambda} = \\dfrac{1239.84}{${p.lam}} = \\mathbf{${E.toFixed(3)}\\text{ eV}}$`,
                                `2. เปรียบเทียบกับ $\\Phi = ${p.phi}\\text{ eV}$: ${E >= p.phi ? '$E \\ge \\Phi$ อิเล็กตรอนหลุดออกได้!' : '$E < \\Phi$ โฟตอนพลังงานไม่พอ อิเล็กตรอนไม่หลุด ($V_s = 0$)'}`,
                                `3. ศักย์หยุดยั้ง $V_s = (E - \\Phi)/e = \\mathbf{${vs.toFixed(2)}\\text{ V}}$`
                            ]
                        };
                    }
                },
                {
                    id: '2-3', title: 'ข้อ 2.3 ความยาวคลื่นสั้นสุดของรังสีเอกซ์ (Duane–Hunt Law)',
                    prompt: p => `หลอดผลิตรังสีเอกซ์ทำงานที่ความต่างศักย์เร่ง $V = ${p.kV}\\text{ kV}$ จงหาความยาวคลื่นสั้นที่สุด $\\lambda_{\\min}$ (pm) ของรังสีเอกซ์แบบต่อเนื่อง`,
                    params: [
                        { key: 'kV', label: 'แรงดันเร่งหลอดรังสีเอกซ์ V (kV)', min: 10, max: 120, step: 5, def: 50 }
                    ],
                    solve: p => {
                        const lpm = (HC_EV_NM / (p.kV * 1000)) * 1000;
                        return {
                            ans: +lpm.toFixed(2), unit: 'pm', ansLabel: 'ความยาวคลื่นสั้นสุด λ_min (pm)',
                            steps: [
                                `1. พลังงานจลน์สูงสุดของอิเล็กตรอน $K_{\\max} = eV = ${p.kV}\\text{ keV} = ${(p.kV * 1000).toLocaleString()}\\text{ eV}$`,
                                `2. ใช้กฎดวน–ฮันต์: $\\lambda_{\\min} = \\dfrac{hc}{eV} = \\dfrac{1239.84\\text{ eV}\\cdot\\text{nm}}{${p.kV * 1000}\\text{ eV}} = ${(lpm / 1000).toFixed(5)}\\text{ nm}$`,
                                `3. แปลงเป็นพิโคเมตร: $\\lambda_{\\min} = \\mathbf{${lpm.toFixed(2)}\\text{ pm}}$`
                            ]
                        };
                    }
                },
                {
                    id: '2-4', title: 'ข้อ 2.4 การกระเจิงคอมพ์ตัน (Compton Scattering)',
                    prompt: p => `โฟตอนรังสีเอกซ์ความยาวคลื่น $\\lambda_0 = ${p.lam0}\\text{ pm}$ ชนอิเล็กตรอนอิสระและกระเจิงออกทำมุม $\\theta = ${p.deg}^\\circ$ จงหาความยาวคลื่นที่เพิ่มขึ้น $\\Delta\\lambda$ (pm)`,
                    params: [
                        { key: 'lam0', label: 'ความยาวคลื่นตั้งต้น λ₀ (pm)', min: 20, max: 100, step: 5, def: 50 },
                        { key: 'deg', label: 'มุมกระเจิง θ (องศา)', min: 15, max: 180, step: 15, def: 90 }
                    ],
                    solve: p => {
                        const fac = 1 - Math.cos(p.deg * Math.PI / 180);
                        const dl = LAM_C_PM * fac;
                        const lp = p.lam0 + dl;
                        return {
                            ans: +dl.toFixed(3), unit: 'pm', ansLabel: 'การเลื่อนความยาวคลื่น Δλ (pm)',
                            steps: [
                                `1. คำนวณ $1 - \\cos(${p.deg}^\\circ) = 1 - (${Math.cos(p.deg * Math.PI / 180).toFixed(4)}) = \\mathbf{${fac.toFixed(4)}}$`,
                                `2. แทนค่าในสูตรคอมพ์ตัน: $\\Delta\\lambda = \\lambda_C(1 - \\cos\\theta) = (2.4263)(${fac.toFixed(4)})$`,
                                `3. คำตอบสุทธิ: $\\Delta\\lambda = \\mathbf{${dl.toFixed(3)}\\text{ pm}}$ (ความยาวคลื่นหลังชน $\\lambda' = ${lp.toFixed(3)}\\text{ pm}$)`
                            ]
                        };
                    }
                },
                {
                    id: '2-5', title: 'ข้อ 2.5 คลื่นสสารของเดอบรอยล์ (de Broglie Wavelength)',
                    prompt: p => `อิเล็กตรอนถูกเร่งจากหยุดนิ่งผ่านความต่างศักย์ไฟฟ้า $V = ${p.V}\\text{ V}$ จงหาความยาวคลื่นเดอบรอยล์ $\\lambda$ (nm)`,
                    params: [
                        { key: 'V', label: 'แรงดันเร่งอิเล็กตรอน V (V)', min: 25, max: 500, step: 25, def: 100 }
                    ],
                    solve: p => {
                        const lam = 1.2264 / Math.sqrt(p.V);
                        return {
                            ans: +lam.toFixed(4), unit: 'nm', ansLabel: 'ความยาวคลื่นเดอบรอยล์ λ (nm)',
                            steps: [
                                `1. สำหรับอิเล็กตรอนแบบไม่สัมพัทธภาพ: $\\lambda = \\dfrac{h}{\\sqrt{2m_e eV}} \\approx \\dfrac{1.2264}{\\sqrt{V}}\\text{ nm}$`,
                                `2. แทนค่า $V = ${p.V}\\text{ V}$: $\\sqrt{${p.V}} = ${Math.sqrt(p.V).toFixed(3)}$`,
                                `3. คำตอบสุทธิ: $\\lambda = \\dfrac{1.2264}{${Math.sqrt(p.V).toFixed(3)}} = \\mathbf{${lam.toFixed(4)}\\text{ nm}}$`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 3, name: 'บทที่ 3: โครงสร้างอะตอมและแบบจำลองโบร์', short: 'บทที่ 3 อะตอมโบร์',
            problems: [
                {
                    id: '3-1', title: 'ข้อ 3.1 รัศมีวงโคจรและพลังงานอะตอมโบร์',
                    prompt: p => `อิเล็กตรอนในอะตอมไฮโดรเจนอยู่ในชั้นพลังงาน $n = ${p.n}$ จงหาระดับพลังงาน $E_n$ (eV) และรัศมีวงโคจร $r_n$`,
                    params: [
                        { key: 'n', label: 'เลขควอนตัมหลัก n', min: 1, max: 7, step: 1, def: 3 }
                    ],
                    solve: p => {
                        const En = -13.6 / (p.n * p.n);
                        const rn = 0.0529 * p.n * p.n;
                        return {
                            ans: +En.toFixed(3), unit: 'eV', ansLabel: 'ระดับพลังงาน E_n (eV)',
                            steps: [
                                `1. รัศมีวงโคจรโบร์: $r_${p.n} = n^2 a_0 = (${p.n}^2)(0.0529) = \\mathbf{${rn.toFixed(4)}\\text{ nm}}$`,
                                `2. ระดับพลังงาน: $E_${p.n} = -\\dfrac{13.6}{n^2} = -\\dfrac{13.6}{${p.n * p.n}}$`,
                                `3. คำตอบสุทธิ: $E_${p.n} = \\mathbf{${En.toFixed(3)}\\text{ eV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '3-2', title: 'ข้อ 3.2 สูตรริดเบิร์กและสเปกตรัมไฮโดรเจน 5 อนุกรม',
                    prompt: p => `อิเล็กตรอนในไฮโดรเจนเปลี่ยนชั้นจาก $n_i = ${p.ni} \\to n_f = ${p.nf}$ จงหาความยาวคลื่นโฟตอนที่เปล่งออก $\\lambda$ (nm)`,
                    params: [
                        { key: 'ni', label: 'ชั้นเริ่มต้น n_i', min: 2, max: 7, step: 1, def: 4 },
                        { key: 'nf', label: 'ชั้นปลายทาง n_f', min: 1, max: 5, step: 1, def: 2 }
                    ],
                    solve: p => {
                        const ni = Math.max(p.ni, p.nf + 1);
                        const nf = p.nf;
                        const inv = RH * (1 / (nf * nf) - 1 / (ni * ni));
                        const lam = 1e9 / inv;
                        const names = { 1: 'Lyman (UV)', 2: 'Balmer (Visible)', 3: 'Paschen (IR)', 4: 'Brackett (IR)', 5: 'Pfund (IR)' };
                        return {
                            ans: +lam.toFixed(1), unit: 'nm', ansLabel: 'ความยาวคลื่นโฟตอน λ (nm)',
                            steps: [
                                `1. ใช้ชั้น $n_i = ${ni} \\to n_f = ${nf}$ (อนุกรม ${names[nf] || ''})`,
                                `2. แทนค่าในสูตรริดเบิร์ก: $\\dfrac{1}{\\lambda} = R_H\\left(\\dfrac{1}{${nf}^2} - \\dfrac{1}{${ni}^2}\\right) = ${(inv / 1e6).toFixed(4)}\\times 10^6\\text{ m}^{-1}$`,
                                `3. คำตอบสุทธิ: $\\lambda = \\mathbf{${lam.toFixed(1)}\\text{ nm}}$ (พลังงาน $\\Delta E = ${(HC_EV_NM / lam).toFixed(2)}\\text{ eV}$)`
                            ]
                        };
                    }
                },
                {
                    id: '3-3', title: 'ข้อ 3.3 ไอออนคล้ายไฮโดรเจน (Hydrogen-Like Ion Z)',
                    prompt: p => `ไอออนที่มีอิเล็กตรอนเดี่ยวเลขอะตอม $Z = ${p.Z}$ (เช่น $\\text{He}^+: Z=2, \\text{Li}^{2+}: Z=3$) อยู่ในชั้น $n = ${p.n}$ จงหาพลังงานไอออไนเซชันที่ต้องใช้ดึงอิเล็กตรอนให้หลุด (eV)`,
                    params: [
                        { key: 'Z', label: 'เลขอะตอม Z', min: 1, max: 6, step: 1, def: 2 },
                        { key: 'n', label: 'ชั้นพลังงาน n', min: 1, max: 4, step: 1, def: 1 }
                    ],
                    solve: p => {
                        const Eion = 13.6 * p.Z * p.Z / (p.n * p.n);
                        return {
                            ans: +Eion.toFixed(2), unit: 'eV', ansLabel: 'พลังงานไอออไนเซชัน (eV)',
                            steps: [
                                `1. ระดับพลังงานไอออนคล้ายไฮโดรเจน: $E_n = -13.6\\dfrac{Z^2}{n^2}\\text{ eV}$`,
                                `2. แทนค่า $Z = ${p.Z}, n = ${p.n}$: $E_${p.n} = -13.6\\dfrac{${p.Z * p.Z}}{${p.n * p.n}} = -${Eion.toFixed(2)}\\text{ eV}$`,
                                `3. พลังงานไอออไนเซชัน $= |E_${p.n}| = \\mathbf{${Eion.toFixed(2)}\\text{ eV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '3-4', title: 'ข้อ 3.4 การทดลองฟรังก์–เฮิรตซ์ (Franck–Hertz)',
                    prompt: p => `หลอดฟรังก์–เฮิรตซ์บรรจุไออะตอมที่มีพลังงานกระตุ้นขั้นแรก $\\Delta E = ${p.dE}\\text{ eV}$ เมื่อจ่ายศักย์เร่ง $V_G = ${p.Vg}\\text{ V}$ อิเล็กตรอนจะชนไม่ยืดหยุ่นได้สูงสุดกี่ครั้ง และแสงที่เปล่งออกมี $\\lambda$ เท่าใด (nm)?`,
                    params: [
                        { key: 'dE', label: 'พลังงานกระตุ้น ΔE (eV) [Hg=4.9]', min: 2.0, max: 12.0, step: 0.1, def: 4.9 },
                        { key: 'Vg', label: 'ความต่างศักย์เร่ง V_G (V)', min: 5, max: 30, step: 1, def: 16 }
                    ],
                    solve: p => {
                        const hits = Math.floor(p.Vg / p.dE);
                        const lam = HC_EV_NM / p.dE;
                        return {
                            ans: +lam.toFixed(1), unit: 'nm', ansLabel: 'ความยาวคลื่นแสงที่เปล่งออก λ (nm)',
                            steps: [
                                `1. จำนวนครั้งการชนไม่ยืดหยุ่นสูงสุด $= \\lfloor V_G / \\Delta E \\rfloor = \\lfloor ${p.Vg} / ${p.dE} \\rfloor = \\mathbf{${hits}\\text{ ครั้ง}}$`,
                                `2. อะตอมคลายพลังงานปล่อยโฟตอน $\\lambda = \\dfrac{hc}{\\Delta E} = \\dfrac{1239.84}{${p.dE}}$`,
                                `3. คำตอบสุทธิ: $\\lambda = \\mathbf{${lam.toFixed(1)}\\text{ nm}}$`
                            ]
                        };
                    }
                },
                {
                    id: '3-5', title: 'ข้อ 3.5 กฎของโมสลีย์สำหรับรังสีเอกซ์ Kα',
                    prompt: p => `เป้าโลหะในหลอดรังสีเอกซ์มีเลขอะตอม $Z = ${p.Z}$ (เช่น Cu=29, Mo=42, W=74) จงประมาณพลังงานโฟตอนรังสีเอกซ์เฉพาะตัวเส้น $K_\\alpha$ (keV)`,
                    params: [
                        { key: 'Z', label: 'เลขอะตอมเป้าโลหะ Z', min: 20, max: 74, step: 1, def: 29 }
                    ],
                    solve: p => {
                        const EkeV = 10.2 * (p.Z - 1) * (p.Z - 1) / 1000;
                        const lamPm = (HC_EV_NM / (EkeV * 1000)) * 1000;
                        return {
                            ans: +EkeV.toFixed(2), unit: 'keV', ansLabel: 'พลังงานรังสีเอกซ์ Kα (keV)',
                            steps: [
                                `1. จากกฎของโมสลีย์ ($n=2\\to 1$): $E(K_\\alpha) \\approx 13.6(Z - 1)^2\\left(1 - \\dfrac{1}{4}\\right) = 10.2(Z - 1)^2\\text{ eV}$`,
                                `2. แทนค่า $Z - 1 = ${p.Z - 1}$: $E(K_\\alpha) = 10.2(${(p.Z - 1) ** 2}) = ${(EkeV * 1000).toFixed(0)}\\text{ eV}$`,
                                `3. คำตอบสุทธิ: $E(K_\\alpha) = \\mathbf{${EkeV.toFixed(2)}\\text{ keV}}$ ($\\lambda \\approx ${lamPm.toFixed(1)}\\text{ pm}$)`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 4, name: 'บทที่ 4: กลศาสตร์ควอนตัมและสมการชเรอดิงเงอร์', short: 'บทที่ 4 ชเรอดิงเงอร์',
            problems: [
                {
                    id: '4-1', title: 'ข้อ 4.1 หลักความไม่แน่นอนของไฮเซนเบิร์ก (Δx Δp ≥ ħ/2)',
                    prompt: p => `อิเล็กตรอนถูกจำกัดตำแหน่งให้อยู่ในช่วงความไม่แน่นอน $\\Delta x = ${p.dx}\\text{ nm}$ จงหาความไม่แน่นอนของอัตราเร็วต่ำสุด $\\Delta v_{\\min}$ ($\\times 10^5\\text{ m/s}$)`,
                    params: [
                        { key: 'dx', label: 'ความไม่แน่นอนตำแหน่ง Δx (nm)', min: 0.05, max: 2.0, step: 0.05, def: 0.10 }
                    ],
                    solve: p => {
                        const dp = HBAR / (2 * p.dx * 1e-9);
                        const dv = dp / ME / 1e5;
                        return {
                            ans: +dv.toFixed(2), unit: '×10⁵ m/s', ansLabel: 'Δv_min (×10⁵ m/s)',
                            steps: [
                                `1. จากหลักไฮเซนเบิร์ก: $\\Delta p_{\\min} = \\dfrac{\\hbar}{2\\Delta x} = \\dfrac{1.055\\times 10^{-34}}{2(${p.dx}\\times 10^{-9})} = ${(dp * 1e24).toFixed(3)}\\times 10^{-24}\\text{ kg}\\cdot\\text{m/s}$`,
                                `2. หารด้วยมวลอิเล็กตรอน $m_e = 9.109\\times 10^{-31}\\text{ kg}$`,
                                `3. คำตอบสุทธิ: $\\Delta v_{\\min} = \\mathbf{${dv.toFixed(2)} \\times 10^5\\text{ m/s}}$`
                            ]
                        };
                    }
                },
                {
                    id: '4-2', title: 'ข้อ 4.2 ความไม่แน่นอนพลังงาน–เวลา (ΔE Δt ≥ ħ/2)',
                    prompt: p => `สถานะกระตุ้นของอะตอมมีอายุขัยเฉลี่ย $\\Delta t = ${p.dt}\\text{ ns}$ จงหาความไม่แน่นอนของระดับพลังงานต่ำสุด $\\Delta E_{\\min}$ ($\\times 10^{-7}\\text{ eV}$)`,
                    params: [
                        { key: 'dt', label: 'อายุขัยสถานะ Δt (ns)', min: 0.5, max: 20.0, step: 0.5, def: 1.0 }
                    ],
                    solve: p => {
                        const dE_eV = (HBAR / (2 * p.dt * 1e-9)) / QE;
                        const scaled = dE_eV * 1e7;
                        return {
                            ans: +scaled.toFixed(2), unit: '×10⁻⁷ eV', ansLabel: 'ΔE_min (×10⁻⁷ eV)',
                            steps: [
                                `1. ใช้สูตร $\\Delta E_{\\min} = \\dfrac{\\hbar}{2\\Delta t}$ โดย $\\hbar/e = 6.582\\times 10^{-16}\\text{ eV}\\cdot\\text{s}$`,
                                `2. แทนค่า $\\Delta t = ${p.dt}\\times 10^{-9}\\text{ s}$`,
                                `3. คำตอบสุทธิ: $\\Delta E_{\\min} = \\mathbf{${scaled.toFixed(2)} \\times 10^{-7}\\text{ eV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '4-3', title: 'ข้อ 4.3 บ่อศักย์ลึกอนันต์ 1 มิติ (Infinite Potential Well)',
                    prompt: p => `อิเล็กตรอนถูกขังในบ่อศักย์ลึกอนันต์ 1 มิติ กว้าง $L = ${p.L}\\text{ nm}$ ในสถานะควอนตัม $n = ${p.n}$ จงหาระดับพลังงาน $E_n$ (eV)`,
                    params: [
                        { key: 'L', label: 'ความกว้างบ่อศักย์ L (nm)', min: 0.10, max: 1.00, step: 0.05, def: 0.50 },
                        { key: 'n', label: 'เลขควอนตัม n', min: 1, max: 5, step: 1, def: 2 }
                    ],
                    solve: p => {
                        const E1 = (H * H) / (8 * ME * Math.pow(p.L * 1e-9, 2)) / QE;
                        const En = E1 * p.n * p.n;
                        return {
                            ans: +En.toFixed(3), unit: 'eV', ansLabel: 'ระดับพลังงาน E_n (eV)',
                            steps: [
                                `1. พลังงานสถานะพื้น $E_1 = \\dfrac{h^2}{8 m_e L^2} = \\mathbf{${E1.toFixed(3)}\\text{ eV}}$`,
                                `2. สถานะ $n = ${p.n}$ (มีจำนวนจุดบัพภายในบ่อ ${p.n - 1} จุด): $E_${p.n} = ${p.n}^2 E_1 = ${p.n * p.n}(${E1.toFixed(3)})$`,
                                `3. คำตอบสุทธิ: $E_${p.n} = \\mathbf{${En.toFixed(3)}\\text{ eV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '4-4', title: 'ข้อ 4.4 การปลดปล่อยโฟตอนจากบ่อศักย์ควอนตัม',
                    prompt: p => `อิเล็กตรอนในบ่อศักย์กว้าง $L = ${p.L}\\text{ nm}$ ตกจากสถานะ $n_i = ${p.ni} \\to n_f = ${p.nf}$ จงหาความยาวคลื่นโฟตอนที่ปลดปล่อยออก $\\lambda$ (nm)`,
                    params: [
                        { key: 'L', label: 'ความกว้างบ่อศักย์ L (nm)', min: 0.20, max: 1.20, step: 0.05, def: 0.50 },
                        { key: 'ni', label: 'สถานะเริ่มต้น n_i', min: 2, max: 5, step: 1, def: 3 },
                        { key: 'nf', label: 'สถานะปลายทาง n_f', min: 1, max: 4, step: 1, def: 1 }
                    ],
                    solve: p => {
                        const ni = Math.max(p.ni, p.nf + 1);
                        const E1 = (H * H) / (8 * ME * Math.pow(p.L * 1e-9, 2)) / QE;
                        const dE = E1 * (ni * ni - p.nf * p.nf);
                        const lam = HC_EV_NM / dE;
                        return {
                            ans: +lam.toFixed(1), unit: 'nm', ansLabel: 'ความยาวคลื่นโฟตอน λ (nm)',
                            steps: [
                                `1. $E_1 = ${E1.toFixed(3)}\\text{ eV}$ และ $\\Delta E = E_1(${ni}^2 - ${p.nf}^2) = (${E1.toFixed(3)})(${ni * ni - p.nf * p.nf}) = \\mathbf{${dE.toFixed(3)}\\text{ eV}}$`,
                                `2. ความยาวคลื่นโฟตอน $\\lambda = \\dfrac{hc}{\\Delta E} = \\dfrac{1239.84}{${dE.toFixed(3)}}$`,
                                `3. คำตอบสุทธิ: $\\lambda = \\mathbf{${lam.toFixed(1)}\\text{ nm}}$`
                            ]
                        };
                    }
                },
                {
                    id: '4-5', title: 'ข้อ 4.5 สัมประสิทธิ์การทะลุผ่านกำแพงศักย์ (Quantum Tunneling)',
                    prompt: p => `อิเล็กตรอนพลังงาน $E = ${p.E}\\text{ eV}$ พุ่งชนกำแพงศักย์สูง $U_0 = ${p.U0}\\text{ eV}$ กว้าง $L = ${p.L}\\text{ nm}$ จงประมาณสัมประสิทธิ์การทะลุผ่าน $T \\approx e^{-2\\kappa L}$ (%)`,
                    params: [
                        { key: 'U0', label: 'ความสูงกำแพง U₀ (eV)', min: 3.0, max: 12.0, step: 0.5, def: 6.0 },
                        { key: 'E', label: 'พลังงานอนุภาค E (eV)', min: 1.0, max: 10.0, step: 0.5, def: 4.0 },
                        { key: 'L', label: 'ความกว้างกำแพง L (nm)', min: 0.05, max: 0.60, step: 0.05, def: 0.20 }
                    ],
                    solve: p => {
                        const diff = Math.max(0.1, p.U0 - p.E);
                        const kappa = Math.sqrt(2 * ME * diff * QE) / HBAR; // m^-1
                        const kappaNm = kappa * 1e-9;
                        const T = Math.exp(-2 * kappaNm * p.L) * 100;
                        return {
                            ans: +T.toFixed(3), unit: '%', ansLabel: 'โอกาสทะลุผ่าน T (%)',
                            steps: [
                                `1. หาค่า $\\kappa = \\dfrac{\\sqrt{2m_e(U_0 - E)}}{\\hbar} = \\mathbf{${kappaNm.toFixed(3)}\\text{ nm}^{-1}}$ (โดย $U_0 - E = ${diff.toFixed(1)}\\text{ eV}$)`,
                                `2. คำนวณเลขชี้กำลัง $2\\kappa L = 2(${kappaNm.toFixed(3)})(${p.L}) = ${(2 * kappaNm * p.L).toFixed(3)}$`,
                                `3. สัมประสิทธิ์การทะลุผ่าน $T \\approx e^{-${(2 * kappaNm * p.L).toFixed(3)}} = \\mathbf{${T.toFixed(3)}\\%}$`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 5, name: 'บทที่ 5: ออร์บิทัล 3 มิติ สปิน และปรากฏการณ์ซีมาน', short: 'บทที่ 5 ออร์บิทัล 3D',
            problems: [
                {
                    id: '5-1', title: 'ข้อ 5.1 ขนาดโมเมนตัมเชิงมุมออร์บิทัล (L)',
                    prompt: p => `อิเล็กตรอนอยู่ในออร์บิทัลที่มีเลขควอนตัม $\\ell = ${p.l}$ (0=s, 1=p, 2=d, 3=f) จงหาขนาดโมเมนตัมเชิงมุม $L$ ในหน่วย $\\hbar$`,
                    params: [
                        { key: 'l', label: 'เลขควอนตัม ℓ (0–4)', min: 0, max: 4, step: 1, def: 2 }
                    ],
                    solve: p => {
                        const Lh = Math.sqrt(p.l * (p.l + 1));
                        const orb = ['s', 'p', 'd', 'f', 'g'][p.l] || p.l;
                        return {
                            ans: +Lh.toFixed(3), unit: 'ħ', ansLabel: 'ขนาดโมเมนตัมเชิงมุม L (หน่วย ħ)',
                            steps: [
                                `1. ออร์บิทัลชนิด $${orb}$ ($\\ell = ${p.l}$) มีจำนวนทิศทาง $m_\\ell$ ทั้งหมด $2\\ell + 1 = ${2 * p.l + 1}$ ค่า`,
                                `2. แทนค่าในสูตร $L = \\sqrt{\\ell(\\ell+1)}\\,\\hbar = \\sqrt{${p.l}(${p.l + 1})}\\,\\hbar = \\sqrt{${p.l * (p.l + 1)}}\\,\\hbar$`,
                                `3. คำตอบสุทธิ: $L = \\mathbf{${Lh.toFixed(3)}\\,\\hbar}$`
                            ]
                        };
                    }
                },
                {
                    id: '5-2', title: 'ข้อ 5.2 ความจุอิเล็กตรอนสูงสุดในชั้นพลังงานหลัก (2n²)',
                    prompt: p => `ตามหลักการกีดกันของเพาลี ชั้นพลังงานหลักที่ $n = ${p.n}$ สามารถบรรจุอิเล็กตรอนได้สูงสุดกี่ตัว?`,
                    params: [
                        { key: 'n', label: 'ชั้นพลังงานหลัก n', min: 1, max: 6, step: 1, def: 3 }
                    ],
                    solve: p => {
                        const cap = 2 * p.n * p.n;
                        return {
                            ans: cap, unit: 'อิเล็กตรอน', ansLabel: 'จำนวนอิเล็กตรอนสูงสุด',
                            steps: [
                                `1. จำนวนออร์บิทัลทั้งหมดในชั้น $n = ${p.n}$ คือ $n^2 = ${p.n * p.n}$ ออร์บิทัล`,
                                `2. แต่ละออร์บิทัลบรรจุได้ 2 สปิน ($m_s = \\pm 1/2$) ตามหลักเพาลี`,
                                `3. คำตอบสุทธิ: $2n^2 = 2(${p.n * p.n}) = \\mathbf{${cap}\\text{ อิเล็กตรอน}}$`
                            ]
                        };
                    }
                },
                {
                    id: '5-3', title: 'ข้อ 5.3 การแยกชั้นพลังงานในปรากฏการณ์ซีมาน (ΔE = μ_B B)',
                    prompt: p => `วางอะตอมไฮโดรเจนในสนามแม่เหล็กสม่ำเสมอ $B = ${p.B}\\text{ T}$ จงหาพลังงานที่แยกชั้น $\\Delta E = \\mu_B B$ (หน่วย $\\mu\\text{eV}$)`,
                    params: [
                        { key: 'B', label: 'สนามแม่เหล็ก B (T)', min: 0.2, max: 5.0, step: 0.2, def: 1.0 }
                    ],
                    solve: p => {
                        const dE_ueV = MU_B_EV * p.B * 1e6;
                        return {
                            ans: +dE_ueV.toFixed(2), unit: 'μeV', ansLabel: 'พลังงานแยกชั้น ΔE (μeV)',
                            steps: [
                                `1. ใช้ค่าโบร์แมกนีตอน $\\mu_B = 5.788 \\times 10^{-5}\\text{ eV/T} = 57.88\\ \\mu\\text{eV/T}$`,
                                `2. แทนค่า: $\\Delta E = (57.88\\ \\mu\\text{eV/T})(${p.B}\\text{ T})$`,
                                `3. คำตอบสุทธิ: $\\Delta E = \\mathbf{${dE_ueV.toFixed(2)}\\ \\mu\\text{eV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '5-4', title: 'ข้อ 5.4 การเลื่อนความยาวคลื่นซีมาน (Zeeman Δλ)',
                    prompt: p => `เส้นสเปกตรัมความยาวคลื่น $\\lambda_0 = ${p.lam}\\text{ nm}$ อยู่ในสนามแม่เหล็ก $B = ${p.B}\\text{ T}$ จงหาการเลื่อนความยาวคลื่นซีมาน $\\Delta\\lambda$ (pm)`,
                    params: [
                        { key: 'lam', label: 'ความยาวคลื่น λ₀ (nm) [Hα=656.1]', min: 400, max: 700, step: 10, def: 656 },
                        { key: 'B', label: 'สนามแม่เหล็ก B (T)', min: 0.5, max: 4.0, step: 0.5, def: 1.0 }
                    ],
                    solve: p => {
                        const dE = MU_B_EV * p.B;
                        const dl_nm = (p.lam * p.lam * dE) / HC_EV_NM;
                        const dl_pm = dl_nm * 1000;
                        return {
                            ans: +dl_pm.toFixed(2), unit: 'pm', ansLabel: 'การเลื่อนความยาวคลื่น Δλ (pm)',
                            steps: [
                                `1. $\\Delta E = \\mu_B B = ${(dE * 1e5).toFixed(3)}\\times 10^{-5}\\text{ eV}$`,
                                `2. $\\Delta\\lambda \\approx \\dfrac{\\lambda_0^2 \\Delta E}{hc} = \\dfrac{(${p.lam})^2 (${(dE * 1e5).toFixed(3)}\\times 10^{-5})}{1239.84} = ${dl_nm.toFixed(5)}\\text{ nm}$`,
                                `3. คำตอบสุทธิ: $\\Delta\\lambda = \\mathbf{${dl_pm.toFixed(2)}\\text{ pm}}$`
                            ]
                        };
                    }
                },
                {
                    id: '5-5', title: 'ข้อ 5.5 แรงแม่เหล็กในการทดลองสเติร์น–เกอร์ลัค',
                    prompt: p => `ลำอะตอมเงินเคลื่อนผ่านสนามแม่เหล็กไม่สม่ำเสมอที่มีความชัน $dB/dz = ${p.grad}\\text{ T/m}$ จงหาขนาดแรงแม่เหล็ก $F_z = \\mu_B (dB/dz)$ ($\\times 10^{-21}\\text{ N}$)`,
                    params: [
                        { key: 'grad', label: 'เกรเดียนต์สนาม dB/dz (T/m)', min: 50, max: 500, step: 25, def: 200 }
                    ],
                    solve: p => {
                        const muB_J = 9.27401e-24;
                        const F = muB_J * p.grad;
                        const scaled = F * 1e21;
                        return {
                            ans: +scaled.toFixed(3), unit: '×10⁻²¹ N', ansLabel: 'แรงแม่เหล็ก F_z (×10⁻²¹ N)',
                            steps: [
                                `1. ค่าโบร์แมกนีตอนในหน่วย SI: $\\mu_B = 9.274 \\times 10^{-24}\\text{ J/T}$`,
                                `2. แทนค่า $F_z = \\mu_B \\dfrac{dB}{dz} = (9.274\\times 10^{-24})(${p.grad})$`,
                                `3. คำตอบสุทธิ: $F_z = \\mathbf{${scaled.toFixed(3)} \\times 10^{-21}\\text{ N}}$ (แยกเป็น 2 ลำขึ้น–ลงเท่ากัน)`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 6, name: 'บทที่ 6: พันธะโมเลกุล ผลึกของแข็ง และสารกึ่งตัวนำ LED', short: 'บทที่ 6 ของแข็ง LED',
            problems: [
                {
                    id: '6-1', title: 'ข้อ 6.1 กฎการเลี้ยวเบนรังสีเอกซ์ของแบรกก์ (Bragg\'s Law)',
                    prompt: p => `ผลึกเกลือแกงมีระยะห่างระนาบอะตอม $d = ${p.d}\\text{ nm}$ เกิดการเลี้ยวเบนอันดับที่ $n = ${p.n}$ ที่มุมแบรกก์ $\\theta = ${p.deg}^\\circ$ จงหาความยาวคลื่นรังสีเอกซ์ $\\lambda$ (nm)`,
                    params: [
                        { key: 'd', label: 'ระยะห่างระนาบผลึก d (nm)', min: 0.15, max: 0.50, step: 0.01, def: 0.28 },
                        { key: 'deg', label: 'มุมแบรกก์ θ (องศา)', min: 10, max: 60, step: 2, def: 16 },
                        { key: 'n', label: 'อันดับการเลี้ยวเบน n', min: 1, max: 3, step: 1, def: 1 }
                    ],
                    solve: p => {
                        const lam = (2 * p.d * Math.sin(p.deg * Math.PI / 180)) / p.n;
                        return {
                            ans: +lam.toFixed(4), unit: 'nm', ansLabel: 'ความยาวคลื่นรังสีเอกซ์ λ (nm)',
                            steps: [
                                `1. จากกฎของแบรกก์: $2d\\sin\\theta = n\\lambda \\implies \\lambda = \\dfrac{2d\\sin\\theta}{n}$`,
                                `2. แทนค่า: $\\lambda = \\dfrac{2(${p.d})\\sin(${p.deg}^\\circ)}{${p.n}} = \\dfrac{2(${p.d})(${Math.sin(p.deg * Math.PI / 180).toFixed(4)})}{${p.n}}$`,
                                `3. คำตอบสุทธิ: $\\lambda = \\mathbf{${lam.toFixed(4)}\\text{ nm}}$`
                            ]
                        };
                    }
                },
                {
                    id: '6-2', title: 'ข้อ 6.2 พลังงานการสั่นของโมเลกุลอะตอมคู่ (Vibrational Energy)',
                    prompt: p => `โมเลกุลอะตอมคู่มีความถี่การสั่น $f = ${p.f} \\times 10^{13}\\text{ Hz}$ อยู่ในสถานะการสั่น $v = ${p.v}$ จงหาพลังงานการสั่น $E_v$ (eV)`,
                    params: [
                        { key: 'f', label: 'ความถี่การสั่น f (×10¹³ Hz)', min: 2.0, max: 12.0, step: 0.5, def: 6.0 },
                        { key: 'v', label: 'เลขควอนตัมการสั่น v', min: 0, max: 4, step: 1, def: 1 }
                    ],
                    solve: p => {
                        const hf_eV = (H * p.f * 1e13) / QE;
                        const Ev = (p.v + 0.5) * hf_eV;
                        return {
                            ans: +Ev.toFixed(3), unit: 'eV', ansLabel: 'พลังงานการสั่น E_v (eV)',
                            steps: [
                                `1. ควอนตัมพลังงาน $hf = ${(hf_eV).toFixed(4)}\\text{ eV}$`,
                                `2. แทนค่าในสูตรฮาร์มอนิกออสซิลเลเตอร์: $E_v = (v + \\tfrac{1}{2})hf = (${p.v + 0.5})(${hf_eV.toFixed(4)})$`,
                                `3. คำตอบสุทธิ: $E_${p.v} = \\mathbf{${Ev.toFixed(3)}\\text{ eV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '6-3', title: 'ข้อ 6.3 ช่องว่างแถบพลังงานและแรงดัน LED (Band Gap)',
                    prompt: p => `หลอด LED เปล่งแสงความยาวคลื่น $\\lambda = ${p.lam}\\text{ nm}$ จงประมาณช่องว่างแถบพลังงาน $E_g$ (eV) และแรงดันเริ่มเปล่งแสง $V_{\\text{on}}$`,
                    params: [
                        { key: 'lam', label: 'ความยาวคลื่น LED λ (nm)', min: 400, max: 680, step: 5, def: 525 }
                    ],
                    solve: p => {
                        const Eg = HC_EV_NM / p.lam;
                        return {
                            ans: +Eg.toFixed(2), unit: 'eV', ansLabel: 'ช่องว่างแถบพลังงาน E_g (eV)',
                            steps: [
                                `1. ความสัมพันธ์โฟตอนของ LED: $E_g \\approx eV_{\\text{on}} \\approx \\dfrac{hc}{\\lambda}$`,
                                `2. แทนค่า: $E_g = \\dfrac{1239.84\\text{ eV}\\cdot\\text{nm}}{${p.lam}\\text{ nm}}$`,
                                `3. คำตอบสุทธิ: $E_g = \\mathbf{${Eg.toFixed(2)}\\text{ eV}}$ (ต้องใช้แรงดันเริ่มเปล่งแสง $V_{\\text{on}} \\approx ${Eg.toFixed(2)}\\text{ V}$)`
                            ]
                        };
                    }
                },
                {
                    id: '6-4', title: 'ข้อ 6.4 หาค่าคงตัวพลังค์ h จากความชันกราฟ LED',
                    prompt: p => `จากการทดลอง Lab 9 พล็อตกราฟ $V_{\\text{on}}$ กับ $1/\\lambda$ ได้ความชัน $m = ${p.slope} \\times 10^{-6}\\text{ V}\\cdot\\text{m}$ จงคำนวณค่าคงตัวพลังค์ $h$ ($\\times 10^{-34}\\text{ J}\\cdot\\text{s}$)`,
                    params: [
                        { key: 'slope', label: 'ความชันกราฟ m (×10⁻⁶ V·m)', min: 1.00, max: 1.50, step: 0.02, def: 1.24 }
                    ],
                    solve: p => {
                        const hExp = (p.slope * 1e-6 * QE) / C;
                        const scaled = hExp * 1e34;
                        const err = Math.abs(hExp - H) / H * 100;
                        return {
                            ans: +scaled.toFixed(3), unit: '×10⁻³⁴ J·s', ansLabel: 'ค่าคงตัวพลังค์ h (×10⁻³⁴ J·s)',
                            steps: [
                                `1. จาก $V_{\\text{on}} = (hc/e)(1/\\lambda)$ ดังนั้นความชัน $m = hc/e \\implies h = me/c$`,
                                `2. แทนค่า: $h = \\dfrac{(${p.slope}\\times 10^{-6})(1.602\\times 10^{-19})}{2.998\\times 10^8}$`,
                                `3. คำตอบสุทธิ: $h = \\mathbf{${scaled.toFixed(3)} \\times 10^{-34}\\text{ J}\\cdot\\text{s}}$ (คลาดเคลื่อน ${err.toFixed(2)}\\%)`
                            ]
                        };
                    }
                },
                {
                    id: '6-5', title: 'ข้อ 6.5 ช่องว่างพลังงานคู่คูเปอร์ในตัวนำยวดยิ่ง (BCS Gap)',
                    prompt: p => `ตัวนำยวดยิ่งมีอุณหภูมิวิกฤต $T_c = ${p.Tc}\\text{ K}$ (เช่น Hg=4.15 K, Nb=9.2 K) จงประมาณพลังงานช่องว่าง BCS $E_{\\text{gap}} \\approx 3.53 k_B T_c$ (meV)`,
                    params: [
                        { key: 'Tc', label: 'อุณหภูมิวิกฤต T_c (K)', min: 1.0, max: 95.0, step: 0.5, def: 9.2 }
                    ],
                    solve: p => {
                        const EmeV = 3.53 * KB_EV * p.Tc * 1000;
                        return {
                            ans: +EmeV.toFixed(2), unit: 'meV', ansLabel: 'BCS Energy Gap (meV)',
                            steps: [
                                `1. ใช้ความสัมพันธ์ของทฤษฎี BCS: $E_{\\text{gap}} \\approx 3.53\\,k_B T_c$`,
                                `2. แทนค่า $k_B = 8.617\\times 10^{-5}\\text{ eV/K}$ และ $T_c = ${p.Tc}\\text{ K}$`,
                                `3. คำตอบสุทธิ: $E_{\\text{gap}} = \\mathbf{${EmeV.toFixed(2)}\\text{ meV}}$`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 7, name: 'บทที่ 7: ฟิสิกส์นิวเคลียร์ กัมมันตภาพรังสี และครึ่งชีวิต', short: 'บทที่ 7 นิวเคลียร์',
            problems: [
                {
                    id: '7-1', title: 'ข้อ 7.1 รัศมีของนิวเคลียส (Nuclear Radius)',
                    prompt: p => `นิวเคลียสของธาตุมีเลขมวล $A = ${p.A}$ (เช่น $^{12}$C=12, $^{56}$Fe=56, $^{235}$U=235) จงหารัศมีนิวเคลียส $R = R_0 A^{1/3}$ (fm)`,
                    params: [
                        { key: 'A', label: 'เลขมวล A', min: 4, max: 238, step: 1, def: 56 }
                    ],
                    solve: p => {
                        const R = 1.2 * Math.cbrt(p.A);
                        return {
                            ans: +R.toFixed(2), unit: 'fm', ansLabel: 'รัศมีนิวเคลียส R (fm)',
                            steps: [
                                `1. ใช้สูตรเชิงประจักษ์ $R = R_0 A^{1/3}$ โดย $R_0 = 1.2\\text{ fm}$`,
                                `2. คำนวณรากที่สาม: $A^{1/3} = (${p.A})^{1/3} = ${Math.cbrt(p.A).toFixed(3)}$`,
                                `3. คำตอบสุทธิ: $R = 1.2(${Math.cbrt(p.A).toFixed(3)}) = \\mathbf{${R.toFixed(2)}\\text{ fm}}$`
                            ]
                        };
                    }
                },
                {
                    id: '7-2', title: 'ข้อ 7.2 มวลพร่องและพลังงานยึดเหนี่ยวต่อนิวคลีออน',
                    prompt: p => `นิวเคลียสที่มีเลขมวล $A = ${p.A}$ มีมวลพร่อง $\\Delta m = ${p.dm}\\text{ u}$ จงหาพลังงานยึดเหนี่ยวต่อนิวคลีออน $B/A$ (MeV/nucleon)`,
                    params: [
                        { key: 'A', label: 'เลขมวล A', min: 4, max: 238, step: 1, def: 4 },
                        { key: 'dm', label: 'มวลพร่อง Δm (u)', min: 0.01, max: 2.00, step: 0.01, def: 0.03 }
                    ],
                    solve: p => {
                        const B = p.dm * 931.5;
                        const BA = B / p.A;
                        return {
                            ans: +BA.toFixed(2), unit: 'MeV/nucleon', ansLabel: 'พลังงานยึดเหนี่ยวต่อนิวคลีออน B/A',
                            steps: [
                                `1. พลังงานยึดเหนี่ยวรวม $B = \\Delta m \\times 931.5 = (${p.dm})(931.5) = \\mathbf{${B.toFixed(2)}\\text{ MeV}}$`,
                                `2. หารด้วยจำนวนนิวคลีออน $A = ${p.A}$`,
                                `3. คำตอบสุทธิ: $B/A = \\mathbf{${BA.toFixed(2)}\\text{ MeV/nucleon}}$`
                            ]
                        };
                    }
                },
                {
                    id: '7-3', title: 'ข้อ 7.3 กฎการสลายตัวและครึ่งชีวิต (Half-Life Decay)',
                    prompt: p => `สารกัมมันตรังสีเริ่มต้นมี $N_0 = ${p.N0}$ นิวเคลียส มีครึ่งชีวิต $T_{1/2} = ${p.Th}\\text{ วัน}$ เมื่อเวลาผ่านไป $t = ${p.t}\\text{ วัน}$ จะเหลือนิวเคลียสกี่ตัว?`,
                    params: [
                        { key: 'N0', label: 'จำนวนตั้งต้น N₀', min: 100, max: 1000, step: 50, def: 800 },
                        { key: 'Th', label: 'ครึ่งชีวิต T½ (วัน)', min: 2, max: 30, step: 1, def: 8 },
                        { key: 't', label: 'เวลาที่ผ่านไป t (วัน)', min: 2, max: 60, step: 2, def: 24 }
                    ],
                    solve: p => {
                        const lam = Math.LN2 / p.Th;
                        const N = p.N0 * Math.pow(0.5, p.t / p.Th);
                        return {
                            ans: +N.toFixed(1), unit: 'นิวเคลียส', ansLabel: 'นิวเคลียสที่เหลือ N(t)',
                            steps: [
                                `1. ค่าคงตัวการสลายตัว $\\lambda = \\dfrac{\\ln 2}{T_{1/2}} = \\dfrac{0.6931}{${p.Th}} = ${lam.toFixed(4)}\\text{ วัน}^{-1}$`,
                                `2. จำนวนรอบครึ่งชีวิต $t / T_{1/2} = ${p.t} / ${p.Th} = ${(p.t / p.Th).toFixed(2)}$`,
                                `3. คำตอบสุทธิ: $N(t) = ${p.N0} (1/2)^{${(p.t / p.Th).toFixed(2)}} = \\mathbf{${N.toFixed(1)}\\text{ นิวเคลียส}}$`
                            ]
                        };
                    }
                },
                {
                    id: '7-4', title: 'ข้อ 7.4 การหาอายุวัตถุโบราณด้วยคาร์บอน-14',
                    prompt: p => `ตรวจพบสัดส่วน $^{14}\\text{C}$ ในซากไม้โบราณเหลืออยู่เพียง $${p.pct}\\%$ ของไม้สด ($T_{1/2} = 5,730\\text{ ปี}$) จงคำนวณอายุของซากไม้โบราณนี้ (ปี)`,
                    params: [
                        { key: 'pct', label: 'ร้อยละ ¹⁴C ที่เหลืออยู่ (%)', min: 5, max: 95, step: 5, def: 25 }
                    ],
                    solve: p => {
                        const age = -5730 * Math.log(p.pct / 100) / Math.LN2;
                        return {
                            ans: Math.round(age), unit: 'ปี', ansLabel: 'อายุวัตถุโบราณ (ปี)',
                            steps: [
                                `1. จาก $N/N_0 = e^{-\\lambda t} \\implies t = -\\dfrac{T_{1/2}}{\\ln 2}\\ln\\left(\\dfrac{N}{N_0}\\right)$`,
                                `2. แทนค่า $N/N_0 = ${(p.pct / 100).toFixed(2)}$: $\\ln(${(p.pct / 100).toFixed(2)}) = ${Math.log(p.pct / 100).toFixed(4)}$`,
                                `3. คำตอบสุทธิ: $t = \\mathbf{${Math.round(age).toLocaleString()}\\text{ ปี}}$`
                            ]
                        };
                    }
                },
                {
                    id: '7-5', title: 'ข้อ 7.5 พลังงานจากปฏิกิริยานิวเคลียร์ (E = Δmc²)',
                    prompt: p => `หากปฏิกิริยานิวเคลียร์เปลี่ยนมวลจำนวน $\\Delta m = ${p.mg}\\text{ mg}$ ให้เป็นพลังงานบริสุทธิ์ จะได้พลังงานเท่าใดในหน่วยล้านจูล (MJ)?`,
                    params: [
                        { key: 'mg', label: 'มวลที่เปลี่ยนเป็นพลังงาน Δm (mg)', min: 0.1, max: 10.0, step: 0.1, def: 1.0 }
                    ],
                    solve: p => {
                        const E_J = (p.mg * 1e-6) * C * C;
                        const E_MJ = E_J / 1e6;
                        return {
                            ans: +E_MJ.toFixed(1), unit: 'MJ', ansLabel: 'พลังงานที่ปลดปล่อย E (MJ)',
                            steps: [
                                `1. แปลงมวล $\\Delta m = ${p.mg}\\text{ mg} = ${p.mg}\\times 10^{-6}\\text{ kg}$`,
                                `2. แทนค่า $E = \\Delta m c^2 = (${p.mg}\\times 10^{-6})(2.998\\times 10^8)^2 = ${(E_J / 1e9).toFixed(3)}\\times 10^9\\text{ J}$`,
                                `3. คำตอบสุทธิ: $E = \\mathbf{${E_MJ.toFixed(1)}\\text{ MJ}}$ (เทียบเท่า ${(E_J / 3.6e6).toFixed(0).toLocaleString()} หน่วยไฟฟ้า kWh!)`
                            ]
                        };
                    }
                }
            ]
        },
        {
            ch: 8, name: 'บทที่ 8: อนุภาคมูลฐาน แบบจำลองมาตรฐาน และจักรวาลวิทยา', short: 'บทที่ 8 ควาร์ก-จักรวาล',
            problems: [
                {
                    id: '8-1', title: 'ข้อ 8.1 การรวมประจุไฟฟ้าของควาร์กในแบริออน (qqq)',
                    prompt: p => `แบริออนประกอบด้วยควาร์กชนิดประจุ $+\\frac{2}{3}e$ ($u,c,t$) จำนวน ${p.nu} ตัว และควาร์กชนิดประจุ $-\\frac{1}{3}e$ ($d,s,b$) จำนวน ${3 - p.nu} ตัว จงหาประจุไฟฟ้ารวม $Q$ (หน่วย $e$)`,
                    params: [
                        { key: 'nu', label: 'จำนวนควาร์ก u/c/t (0–3 ตัว)', min: 0, max: 3, step: 1, def: 2 }
                    ],
                    solve: p => {
                        const nd = 3 - p.nu;
                        const Q = (2 * p.nu - nd) / 3;
                        const names = { 3: 'Δ⁺⁺ (uuu)', 2: 'โปรตอน p (uud)', 1: 'นิวตรอน n (udd)', 0: 'Δ⁻ (ddd)' };
                        return {
                            ans: +Q.toFixed(0), unit: 'e', ansLabel: 'ประจุไฟฟ้ารวม Q (หน่วย e)',
                            steps: [
                                `1. องค์ประกอบควาร์ก: $u$ ${p.nu} ตัว + $d$ ${nd} ตัว → ตัวอย่างเช่น <strong>${names[p.nu]}</strong>`,
                                `2. รวมประจุ: $Q = ${p.nu}\\left(+\\tfrac{2}{3}\\right) + ${nd}\\left(-\\tfrac{1}{3}\\right) = \\dfrac{${2 * p.nu - nd}}{3}e$`,
                                `3. คำตอบสุทธิ: $Q = \\mathbf{${Q > 0 ? '+' : ''}${Q.toFixed(0)}e}$ (เลขแบริออน $B = +1$)`
                            ]
                        };
                    }
                },
                {
                    id: '8-2', title: 'ข้อ 8.2 พลังงานขีดเริ่มการผลิตคู่อนุภาค (Pair Production)',
                    prompt: p => `ต้องการสร้างคู่ อนุภาค–ปฏิอนุภาค ที่มีมวลนิ่งตัวละ $m c^2 = ${p.m}\\text{ MeV}$ (เช่น $e^\\pm = 0.511$, $\\mu^\\pm = 105.7$) จงหาพลังงานโฟตอนต่ำสุด $E_{\\min}$ (MeV)`,
                    params: [
                        { key: 'm', label: 'พลังงานนิ่งอนุภาค mc² (MeV)', min: 0.511, max: 200, step: 0.5, def: 0.511 }
                    ],
                    solve: p => {
                        const Emin = 2 * p.m;
                        return {
                            ans: +Emin.toFixed(3), unit: 'MeV', ansLabel: 'พลังงานขีดเริ่ม E_min (MeV)',
                            steps: [
                                `1. การผลิตคู่ต้องสร้างทั้งอนุภาคและปฏิอนุภาคพร้อมกัน: $E_{\\min} = 2 m c^2$`,
                                `2. แทนค่า: $E_{\\min} = 2(${p.m}\\text{ MeV})$`,
                                `3. คำตอบสุทธิ: $E_{\\min} = \\mathbf{${Emin.toFixed(3)}\\text{ MeV}}$`
                            ]
                        };
                    }
                },
                {
                    id: '8-3', title: 'ข้อ 8.3 กฎของฮับเบิลและการขยายตัวของเอกภพ (v = H₀ d)',
                    prompt: p => `กาแล็กซีอยู่ห่างจากโลก $d = ${p.d}\\text{ Mpc}$ กำหนดค่าคงตัวฮับเบิล $H_0 = ${p.H0}\\text{ km/s/Mpc}$ จงหาความเร็วที่กาแล็กซีเคลื่อนที่ถอยห่าง $v$ (km/s)`,
                    params: [
                        { key: 'd', label: 'ระยะห่างกาแล็กซี d (Mpc)', min: 10, max: 500, step: 10, def: 150 },
                        { key: 'H0', label: 'ค่าคงตัวฮับเบิล H₀ (km/s/Mpc)', min: 67, max: 74, step: 1, def: 70 }
                    ],
                    solve: p => {
                        const v = p.H0 * p.d;
                        const z = v / (C / 1000);
                        return {
                            ans: Math.round(v), unit: 'km/s', ansLabel: 'ความเร็วถอยห่าง v (km/s)',
                            steps: [
                                `1. ใช้กฎของฮับเบิล: $v = H_0 d = (${p.H0}\\text{ km/s/Mpc})(${p.d}\\text{ Mpc})$`,
                                `2. คำตอบสุทธิ: $v = \\mathbf{${Math.round(v).toLocaleString()}\\text{ km/s}}$`,
                                `3. ค่า Cosmological Redshift โดยประมาณ $z \\approx v/c = ${z.toFixed(4)}$`
                            ]
                        };
                    }
                },
                {
                    id: '8-4', title: 'ข้อ 8.4 รังสีไมโครเวฟพื้นหลังของเอกภพ (CMB Wien Peak)',
                    prompt: p => `รังสีไมโครเวฟพื้นหลังของเอกภพมีอุณหภูมิ $T = ${p.T}\\text{ K}$ (ปัจจุบัน $2.725\\text{ K}$) จงหาความยาวคลื่นยอดสเปกตรัม $\\lambda_{\\max}$ (mm)`,
                    params: [
                        { key: 'T', label: 'อุณหภูมิ CMB T (K)', min: 1.0, max: 10.0, step: 0.05, def: 2.725 }
                    ],
                    solve: p => {
                        const lmm = 2.89777 / p.T;
                        return {
                            ans: +lmm.toFixed(3), unit: 'mm', ansLabel: 'ความยาวคลื่นยอด CMB λ_max (mm)',
                            steps: [
                                `1. ใช้กฎของวีนในหน่วยมิลลิเมตร: $\\lambda_{\\max}(\\text{mm}) = \\dfrac{2.898}{T(\\text{K})}$`,
                                `2. แทนค่า $T = ${p.T}\\text{ K}$`,
                                `3. คำตอบสุทธิ: $\\lambda_{\\max} = \\mathbf{${lmm.toFixed(3)}\\text{ mm}}$ (ย่านไมโครเวฟ)`
                            ]
                        };
                    }
                },
                {
                    id: '8-5', title: 'ข้อ 8.5 ค่าพัฒนาการการเรียนรู้ (Hake\'s Normalized Gain)',
                    prompt: p => `นักศึกษาได้คะแนน Pre-Test $= ${p.pre}\\%$ และหลังเรียนด้วย 3D AR Simulator ได้คะแนน Post-Test $= ${p.post}\\%$ จงคำนวณค่า Hake's Normalized Gain $\\langle g \\rangle$`,
                    params: [
                        { key: 'pre', label: 'คะแนนก่อนเรียน Pre-Test (%)', min: 10, max: 80, step: 5, def: 40 },
                        { key: 'post', label: 'คะแนนหลังเรียน Post-Test (%)', min: 40, max: 100, step: 5, def: 85 }
                    ],
                    solve: p => {
                        const g = (p.post - p.pre) / (100 - p.pre);
                        const lvl = g >= 0.7 ? 'สูง (High Gain)' : (g >= 0.3 ? 'ปานกลาง (Medium Gain)' : 'ต่ำ (Low Gain)');
                        return {
                            ans: +g.toFixed(3), unit: '', ansLabel: "Hake's Normalized Gain ⟨g⟩",
                            steps: [
                                `1. สูตร Hake's Gain: $\\langle g \\rangle = \\dfrac{\\text{Post\\%} - \\text{Pre\\%}}{100 - \\text{Pre\\%}}$`,
                                `2. แทนค่า: $\\langle g \\rangle = \\dfrac{${p.post} - ${p.pre}}{100 - ${p.pre}} = \\dfrac{${p.post - p.pre}}{${100 - p.pre}}$`,
                                `3. คำตอบสุทธิ: $\\langle g \\rangle = \\mathbf{${g.toFixed(3)}}$ (ระดับพัฒนาการ: <strong>${lvl}</strong>)`
                            ]
                        };
                    }
                }
            ]
        }
    ];

    root.MP2027_PROBLEMS = CHAPTERS;
})(typeof window !== 'undefined' ? window : this);
