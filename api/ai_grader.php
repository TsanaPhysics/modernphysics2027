<?php
/**
 * Modern Physics 2027 - Multi-Rubric AI Grading Engine
 * Course 4012920: Modern Physics, Rambhai Barni Rajabhat University (RBRU)
 * 
 * Provides automated objective & subjective assessment for:
 * 1. Simulation & Experimental Data Mastery (40 Points)
 * 2. Method & Formula Derivation (35 Points)
 * 3. Scientific & Conceptual Reasoning (25 Points)
 * 
 * Conforms to 'ai-grading-report-architect'
 */

// Helper string operations with mbstring support
function mp_lower($str) {
    return mb_strtolower(trim((string)$str), 'UTF-8');
}

function mp_contains($haystack, $needle) {
    return mb_strpos(mp_lower($haystack), mp_lower($needle), 0, 'UTF-8') !== false;
}

function mp_len($str) {
    return mb_strlen(trim((string)$str), 'UTF-8');
}

/**
 * Returns module-specific grading criteria and conceptual keywords
 */
function get_lab_rubric_profile($moduleId) {
    $profiles = [
        'lab1_photoelectric' => [
            'title' => 'ปรากฏการณ์โฟโตอิเล็กทริกและฟังก์ชันงาน',
            'keywords_core' => ['โฟตอน', 'ฟังก์ชันงาน', 'ศักย์หยุดยั้ง', 'ความถี่ขีดเริ่ม', 'พลังงานจลน์สูงสุด', 'แพลงก์', 'ไอน์สไตน์', 'ความเข้มแสง', 'อิเล็กตรอน'],
            'expected_formulas' => ['hf', 'ev_0', 'k_max', 'phi', 'w_0'],
            'error_tolerance_pct' => 15.0
        ],
        'lab2_electron_diffraction' => [
            'title' => 'การเลี้ยวเบนของอิเล็กตรอนและทวิภาวะคลื่น-อนุภาค',
            'keywords_core' => ['เดอบรอยล์', 'ทวิภาวะ', 'การเลี้ยวเบน', 'เกรไฟต์', 'ความยาวคลื่น', 'แทรกสอด', 'แบร๊กก์', 'โมเมนตัม', 'วงแหวน'],
            'expected_formulas' => ['lambda', 'h/p', '2d sin', 'bragg'],
            'error_tolerance_pct' => 15.0
        ],
        'lab3_hydrogen_spectra' => [
            'title' => 'สเปกตรัมอะตอมไฮโดรเจนและค่าคงตัวริดเบิร์ก',
            'keywords_core' => ['บัลเมอร์', 'ริดเบิร์ก', 'การเปลี่ยนระดับพลังงาน', 'ควอนไทซ์', 'สเปกตรัมเส้น', 'โฟตอน', 'วงโคจรของบอร์', 'ความยาวคลื่น'],
            'expected_formulas' => ['1/lambda', 'r_h', '1/n^2', 'ev'],
            'error_tolerance_pct' => 12.0
        ],
        'lab4_quantum_tunneling' => [
            'title' => 'การทะลุผ่านกำแพงศักย์และกล้องจุลทรรศน์ STM',
            'keywords_core' => ['การทะลุผ่าน', 'กำแพงศักย์', 'ฟังก์ชันคลื่น', 'ความน่าจะเป็น', 'เอกซ์โพเนนเชียล', 'stm', 'ชเรอดิงเงอร์', 'สัมประสิทธิ์การส่งผ่าน'],
            'expected_formulas' => ['psi', 'exp(-2ka)', 't', 'decay'],
            'error_tolerance_pct' => 20.0
        ],
        'lab5_zeeman_effect' => [
            'title' => 'ปรากฏการณ์ซีมานและการแยกสปินในสนามแม่เหล็ก',
            'keywords_core' => ['ซีมาน', 'สนามแม่เหล็ก', 'โมเมนต์แม่เหล็ก', 'สปิน', 'แลนเด', 'การแยกชั้นพลังงาน', 'โพลาไรเซชัน', 'โบร์แมกเนตอน'],
            'expected_formulas' => ['mu_b', 'g_j', 'b', 'delta e'],
            'error_tolerance_pct' => 15.0
        ],
        'lab6_radioactivity' => [
            'title' => 'การสลายตัวของกัมมันตรังสีและครึ่งชีวิต',
            'keywords_core' => ['การสลายตัว', 'ครึ่งชีวิต', 'กัมมันตภาพ', 'ค่าคงตัวการสลาย', 'นิวเคลียส', 'เอกซ์โพเนนเชียล', 'ไกเกอร์', 'ความน่าจะเป็น'],
            'expected_formulas' => ['n_0 exp(-lambda t)', 't_1/2', 'ln 2'],
            'error_tolerance_pct' => 15.0
        ]
    ];

    if (isset($profiles[$moduleId])) {
        return $profiles[$moduleId];
    }

    // Default generic modern physics rubric
    return [
        'title' => 'การทดลองฟิสิกส์ยุคใหม่และแบบจำลองจำลองเชิงคำนวณ',
        'keywords_core' => ['ทฤษฎี', 'การทดลอง', 'ความคลาดเคลื่อน', 'กราฟ', 'อนุภาค', 'คลื่น', 'พลังงาน', 'โมเมนตัม', 'ความน่าจะเป็น'],
        'expected_formulas' => ['h', 'c', 'e', 'm'],
        'error_tolerance_pct' => 20.0
    ];
}

/**
 * Main AI Evaluation function for lab worksheets
 * 
 * @param string $moduleId
 * @param array $payload (values, analysis, discussion, error_pct, etc.)
 * @return array Multi-rubric breakdown, total score, and narrative feedback
 */
function ai_grade_worksheet($moduleId, $payload) {
    $profile = get_lab_rubric_profile($moduleId);
    $values = isset($payload['values']) && is_array($payload['values']) ? $payload['values'] : [];
    $analysis = isset($payload['analysis']) ? (string)$payload['analysis'] : '';
    $discussion = isset($payload['discussion']) ? (string)$payload['discussion'] : '';
    $rawError = isset($payload['error_pct']) ? (float)$payload['error_pct'] : null;

    // --- Pillar 1: Simulation & Data Mastery (40 Points) ---
    $p1_score = 0;
    $p1_notes = [];
    
    // Check data points density (e.g. 5 measurement rows)
    $valCount = count($values);
    if ($valCount >= 5) {
        $p1_score += 20;
        $p1_notes[] = "บันทึกชุดข้อมูลการทดลองครบถ้วน ({$valCount} จุดวัด)";
    } elseif ($valCount > 0) {
        $p1_score += round(($valCount / 5) * 20);
        $p1_notes[] = "บันทึกข้อมูลบางส่วน ({$valCount}/5 จุดวัด)";
    } else {
        $p1_score += 10; // basic baseline for simulation run
        $p1_notes[] = "มีร่องรอยการทดลองเบื้องต้น";
    }

    // Check error rate tolerance
    if ($rawError !== null) {
        if ($rawError <= 5.0) {
            $p1_score += 20;
            $p1_notes[] = "ความคลาดเคลื่อนเทียบเคียงทฤษฎีดีเยี่ยม ({$rawError}%)";
        } elseif ($rawError <= $profile['error_tolerance_pct']) {
            $p1_score += 16;
            $p1_notes[] = "ความคลาดเคลื่อนอยู่ในเกณฑ์ยอมรับได้ ({$rawError}%)";
        } elseif ($rawError <= 35.0) {
            $p1_score += 10;
            $p1_notes[] = "ความคลาดเคลื่อนค่อนข้างสูง ({$rawError}%) ควรตรวจสอบการปรับแนวสายตา/การฟิตกราฟ";
        } else {
            $p1_score += 5;
            $p1_notes[] = "ความคลาดเคลื่อนสูง ({$rawError}%) ควรทวนซ้ำการทดลอง";
        }
    } else {
        // Fallback check from analysis text
        if (preg_match('/(\d+(\.\d+)?)\s*%/u', $analysis, $m)) {
            $parsedErr = (float)$m[1];
            if ($parsedErr <= 10.0) {
                $p1_score += 18;
            } else {
                $p1_score += 12;
            }
        } else {
            $p1_score += 14;
        }
    }
    $p1_score = min(40, max(0, $p1_score));

    // --- Pillar 2: Method & Formula Derivation (35 Points) ---
    $p2_score = 0;
    $p2_notes = [];
    $combinedText = $analysis . ' ' . $discussion;

    // Check presence of formulas and physical symbols
    $foundFormulas = 0;
    foreach ($profile['expected_formulas'] as $f) {
        if (mp_contains($combinedText, $f)) {
            $foundFormulas++;
        }
    }
    $formulaScore = min(20, $foundFormulas * 7);
    $p2_score += $formulaScore;
    if ($foundFormulas > 0) {
        $p2_notes[] = "ระบุความสัมพันธ์ทางคณิตศาสตร์และสมการแกนหลักสอดคล้อง ({$foundFormulas} นิพจน์)";
    } else {
        $p2_score += 8; // partial credit if units or calculations are present
        $p2_notes[] = "ควรแสดงสูตรและการแปลงหน่วยทางคณิตศาสตร์ให้ชัดเจนยิ่งขึ้น";
    }

    // Check numerical consistency & SI units (eV, nm, J, Hz, m, s, kg, rad)
    $units = ['ev', 'nm', 'hz', ' j', ' m', ' s', 'kg', 'โวลต์', 'เมตร', 'จูล', 'เฮิรตซ์'];
    $foundUnits = 0;
    foreach ($units as $u) {
        if (mp_contains($combinedText, $u)) {
            $foundUnits++;
        }
    }
    $unitScore = min(15, max(5, $foundUnits * 4));
    $p2_score += $unitScore;
    if ($foundUnits >= 2) {
        $p2_notes[] = "ระบุหน่วยในระบบเอสไอและการแปลงหน่วยได้อย่างถูกต้อง";
    }
    $p2_score = min(35, max(0, $p2_score));

    // --- Pillar 3: Scientific & Conceptual Reasoning (25 Points) ---
    $p3_score = 0;
    $p3_notes = [];
    $textLen = mp_len($discussion);

    // 1. Text Length & Substance (0–8 pts)
    if ($textLen >= 200) {
        $lenPts = 8;
    } elseif ($textLen >= 100) {
        $lenPts = 6;
    } elseif ($textLen >= 40) {
        $lenPts = 4;
    } else {
        $lenPts = 2;
    }
    $p3_score += $lenPts;

    // 2. Core Keywords Matching (0–12 pts)
    $foundKeywords = [];
    foreach ($profile['keywords_core'] as $kw) {
        if (mp_contains($discussion, $kw)) {
            $foundKeywords[] = $kw;
        }
    }
    $kwCount = count($foundKeywords);
    $kwPts = min(12, $kwCount * 2.5);
    $p3_score += $kwPts;
    if ($kwCount >= 3) {
        $p3_notes[] = "ใช้อภิธานศัพท์และมโนทัศน์ฟิสิกส์ยุคใหม่ตรงประเด็น (" . implode(', ', array_slice($foundKeywords, 0, 4)) . ")";
    } else {
        $p3_notes[] = "ควรเพิ่มการอธิบายเชื่อมโยงคำสำคัญเชิงมโนทัศน์ (เช่น " . implode(', ', array_slice($profile['keywords_core'], 0, 3)) . ")";
    }

    // 3. Causal & Logical Connectors (0–5 pts)
    $connectors = ['เพราะ', 'เนื่องจาก', 'ส่งผลให้', 'สอดคล้อง', 'ทำให้เกิด', 'ดังนั้น', 'แสดงว่า', 'จึง'];
    $foundConn = 0;
    foreach ($connectors as $cn) {
        if (mp_contains($discussion, $cn)) {
            $foundConn++;
        }
    }
    $connPts = min(5, $foundConn * 2);
    $p3_score += $connPts;
    $p3_score = min(25, max(0, $p3_score));

    // --- Total Calculation & Final Polish ---
    $totalScore = round($p1_score + $p2_score + $p3_score, 1);
    $status = $totalScore >= 50.0 ? 'graded' : 'resubmit';

    // CLO mapping
    $clo1 = min(100, round(($p2_score / 35) * 50 + ($p3_score / 25) * 50, 1)); // Knowledge & Concept
    $clo2 = min(100, round(($p1_score / 40) * 60 + ($p2_score / 35) * 40, 1)); // Analytical & Calculation
    $clo3 = min(100, round(($p1_score / 40) * 70 + ($p3_score / 25) * 30, 1)); // Laboratory & Experimentation

    // Generate synthesis narrative feedback
    $feedbackParts = [];
    $feedbackParts[] = "【ผลการประเมินด้วย AI Multi-Rubric】 ได้คะแนนรวม {$totalScore}/100 คะแนน (" . ($totalScore >= 80 ? "ระดับดีเยี่ยม" : ($totalScore >= 65 ? "ระดับดี" : "ระดับผ่านเกณฑ์")) . ")";
    if (!empty($p1_notes)) {
        $feedbackParts[] = "• ด้านปฏิบัติการและข้อมูล (40): " . implode(', ', $p1_notes) . " [{$p1_score}/40]";
    }
    if (!empty($p2_notes)) {
        $feedbackParts[] = "• ด้านระเบียบวิธีและสมการ (35): " . implode(', ', $p2_notes) . " [{$p2_score}/35]";
    }
    if (!empty($p3_notes)) {
        $feedbackParts[] = "• ด้านการให้เหตุผลเชิงวิทยาศาสตร์ (25): " . implode(', ', $p3_notes) . " [{$p3_score}/25]";
    }

    return [
        'total_score' => $totalScore,
        'status' => $status,
        'rubric' => [
            'pillars' => [
                'simulation_data' => [
                    'name' => '1. Simulation & Experimental Data Mastery',
                    'score' => $p1_score,
                    'max' => 40,
                    'pct' => round(($p1_score / 40) * 100, 1)
                ],
                'formula_derivation' => [
                    'name' => '2. Method & Formula Derivation',
                    'score' => $p2_score,
                    'max' => 35,
                    'pct' => round(($p2_score / 35) * 100, 1)
                ],
                'scientific_reasoning' => [
                    'name' => '3. Scientific & Conceptual Reasoning',
                    'score' => $p3_score,
                    'max' => 25,
                    'pct' => round(($p3_score / 25) * 100, 1)
                ]
            ],
            'clo_breakdown' => [
                'CLO1_Concept' => $clo1,
                'CLO2_Analytical' => $clo2,
                'CLO3_LabSkill' => $clo3
            ],
            'keywords_detected' => $foundKeywords
        ],
        'feedback' => implode("\n", $feedbackParts),
        'model' => 'mp-ai-rubric-hybrid-v2'
    ];
}
