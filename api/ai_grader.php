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
 * Extract plain text from uploaded .docx, .txt, or .md lab reports (pure PHP, zero dependencies)
 */
function extract_report_text($filePath, $ext) {
    $ext = strtolower($ext);
    if (!is_file($filePath) || !is_readable($filePath)) return '';

    if (in_array($ext, ['txt', 'md', 'csv'], true)) {
        return mb_substr(file_get_contents($filePath), 0, 8000, 'UTF-8');
    }

    if ($ext === 'docx' && class_exists('ZipArchive')) {
        $zip = new ZipArchive();
        if ($zip->open($filePath) === true) {
            $xml = $zip->getFromName('word/document.xml');
            $zip->close();
            if ($xml !== false) {
                $xml = str_replace(['</w:p>', '</w:tr>', '</w:tc>'], ["\n", "\n", " | "], $xml);
                $text = strip_tags($xml);
                $text = html_entity_decode($text, ENT_QUOTES | ENT_XML1, 'UTF-8');
                $text = preg_replace('/[ \t]+/', ' ', $text);
                $text = preg_replace('/\n{3,}/', "\n\n", $text);
                return mb_substr(trim($text), 0, 8000, 'UTF-8');
            }
        }
    }
    return '';
}

/**
 * Call Local Ollama LLM (e.g. gemma4:latest) for deep Thai academic grading & personalized feedback.
 * Returns null if Ollama is offline or times out (graceful fallback to heuristic engine).
 */
function ollama_grade_report($profile, $payload, $baseline) {
    if (!function_exists('curl_init')) return null;

    $ollamaUrl = getenv('OLLAMA_HOST') ?: 'http://127.0.0.1:11434';
    // Quick 1.5s availability & model check
    $ch = curl_init(rtrim($ollamaUrl, '/') . '/api/tags');
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 1, CURLOPT_TIMEOUT => 2]);
    $tagsRaw = curl_exec($ch);
    $tagsCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($tagsCode < 200 || $tagsCode >= 300 || !$tagsRaw) return null;

    $tags = json_decode($tagsRaw, true);
    $rawModels = (isset($tags['models']) && is_array($tags['models'])) ? $tags['models'] : [];
    $names = array_values(array_filter(array_map(function($m) { return isset($m['name']) ? $m['name'] : ''; }, $rawModels), function($n) {
        return $n !== '' && stripos($n, 'embed') === false;
    }));
    if (empty($names)) return null;

    $model = $names[0];
    foreach (['gemma4:latest', 'llama3.2:latest', 'deepseek-r1:latest', 'qwen3.6:latest'] as $pref) {
        if (in_array($pref, $names, true)) { $model = $pref; break; }
    }

    $discussion = trim((string)(isset($payload['discussion']) ? $payload['discussion'] : ''));
    $conclusion = trim((string)(isset($payload['conclusion']) ? $payload['conclusion'] : ''));
    $postLabs   = isset($payload['post_lab_answers']) && is_array($payload['post_lab_answers']) ? $payload['post_lab_answers'] : [];
    $postLabTxt = '';
    foreach ($postLabs as $idx => $qa) {
        $q = isset($qa['question']) ? $qa['question'] : ('Q' . ($idx + 1));
        $a = isset($qa['answer']) ? trim($qa['answer']) : '';
        $postLabTxt .= "{$q}\nคำตอบ: " . ($a !== '' ? $a : '(ไม่ได้ตอบ)') . "\n";
    }
    $reportText = trim((string)(isset($payload['report_text']) ? $payload['report_text'] : ''));
    $analysis   = trim((string)(isset($payload['analysis']) ? $payload['analysis'] : ''));
    $attName    = trim((string)(isset($payload['attachment_name']) ? $payload['attachment_name'] : ''));
    $errPct     = isset($payload['error_pct']) && $payload['error_pct'] !== null ? $payload['error_pct'] . '%' : 'ไม่ระบุ';
    $valsJson   = json_encode(isset($payload['values']) ? $payload['values'] : [], JSON_UNESCAPED_UNICODE);

    $prompt = "คุณคืออาจารย์ผู้ตรวจรายงานปฏิบัติการฟิสิกส์ยุคใหม่ (รายวิชา 4012920 มรภ.รำไพพรรณี)\n"
        . "หัวข้อปฏิบัติการ: {$profile['title']}\n"
        . "ค่าที่บันทึกในตาราง: {$valsJson}\n"
        . "ผลการวิเคราะห์/ความคลาดเคลื่อน: {$analysis} (Error: {$errPct})\n"
        . "ส่วนที่ 1 สรุปผลการทดลอง: " . ($conclusion !== '' ? $conclusion : '(ไม่ได้กรอก)') . "\n"
        . "ส่วนที่ 2 วิเคราะห์และอภิปรายผล: " . ($discussion !== '' ? $discussion : '(ไม่ได้กรอก)') . "\n"
        . ($postLabTxt !== '' ? "ส่วนที่ 3 คำถามท้ายการทดลอง:\n{$postLabTxt}" : "")
        . ($attName !== '' ? "ไฟล์รายงานที่แนบ: {$attName}\n" : "")
        . ($reportText !== '' ? "เนื้อหาที่ดึงจากไฟล์รายงาน:\n" . mb_substr($reportText, 0, 3500, 'UTF-8') . "\n" : "")
        . "\nจงตรวจประเมินและตอบกลับเป็น JSON เท่านั้นตามโครงสร้างนี้:\n"
        . '{"p1_score": <0-40>, "p2_score": <0-35>, "p3_score": <0-25>, "strengths": ["จุดแข็งภาษาไทย 1-2 ข้อ"], "improvements": ["ข้อเสนอแนะเชิงพัฒนาภาษาไทย 1-2 ข้อ"], "feedback": "สรุปฟีดแบ็กภาษาไทยแบบสร้างสรรค์ 2-4 ประโยคสำหรับนักศึกษาคนนี้โดยตรง"}';

    $ch = curl_init(rtrim($ollamaUrl, '/') . '/api/chat');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        CURLOPT_CONNECTTIMEOUT => 2,
        CURLOPT_TIMEOUT        => 45,
        CURLOPT_POSTFIELDS     => json_encode([
            'model'    => $model,
            'format'   => 'json',
            'stream'   => false,
            'messages' => [
                ['role' => 'system', 'content' => 'You are an expert Thai university physics professor grading lab reports. Always output valid JSON only.'],
                ['role' => 'user', 'content' => $prompt]
            ],
            'options'  => ['temperature' => 0.25, 'num_predict' => 700]
        ], JSON_UNESCAPED_UNICODE)
    ]);
    $resRaw = curl_exec($ch);
    $resCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($resCode < 200 || $resCode >= 300 || !$resRaw) return null;
    $res = json_decode($resRaw, true);
    $content = trim(isset($res['message']['content']) ? $res['message']['content'] : '');
    $content = trim(preg_replace('/<think>[\s\S]*?<\/think>/i', '', $content));
    $parsed = json_decode($content, true);
    if (!is_array($parsed) || !isset($parsed['p1_score'])) return null;

    $p1 = min(40, max(0, round((float)$parsed['p1_score'], 1)));
    $p2 = min(35, max(0, round((float)$parsed['p2_score'], 1)));
    $p3 = min(25, max(0, round((float)$parsed['p3_score'], 1)));
    $tot = round($p1 + $p2 + $p3, 1);

    $fbLines = ["【ผลการตรวจรายงานด้วย AI Ollama ({$model})】 คะแนนรวม {$tot}/100 คะแนน"];
    if (!empty($parsed['feedback'])) $fbLines[] = $parsed['feedback'];
    if (!empty($parsed['strengths']) && is_array($parsed['strengths'])) {
        $fbLines[] = "✅ จุดแข็ง: " . implode(' | ', $parsed['strengths']);
    }
    if (!empty($parsed['improvements']) && is_array($parsed['improvements'])) {
        $fbLines[] = "💡 ข้อเสนอแนะเพื่อพัฒนา: " . implode(' | ', $parsed['improvements']);
    }

    $baseline['total_score'] = $tot;
    $baseline['status'] = $tot >= 50.0 ? 'graded' : 'resubmit';
    $baseline['rubric']['pillars']['simulation_data']['score'] = $p1;
    $baseline['rubric']['pillars']['simulation_data']['pct'] = round(($p1 / 40) * 100, 1);
    $baseline['rubric']['pillars']['formula_derivation']['score'] = $p2;
    $baseline['rubric']['pillars']['formula_derivation']['pct'] = round(($p2 / 35) * 100, 1);
    $baseline['rubric']['pillars']['scientific_reasoning']['score'] = $p3;
    $baseline['rubric']['pillars']['scientific_reasoning']['pct'] = round(($p3 / 25) * 100, 1);
    $baseline['rubric']['clo_breakdown'] = [
        'CLO1_Concept'    => min(100, round(($p2 / 35) * 50 + ($p3 / 25) * 50, 1)),
        'CLO2_Analytical' => min(100, round(($p1 / 40) * 60 + ($p2 / 35) * 40, 1)),
        'CLO3_LabSkill'   => min(100, round(($p1 / 40) * 70 + ($p3 / 25) * 30, 1))
    ];
    $baseline['feedback'] = implode("\n", $fbLines);
    $baseline['model'] = "ollama:{$model}";
    return $baseline;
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
    $conclusion = isset($payload['conclusion']) ? trim((string)$payload['conclusion']) : '';
    $postLabs = isset($payload['post_lab_answers']) && is_array($payload['post_lab_answers']) ? $payload['post_lab_answers'] : [];
    $postAnsConcat = '';
    $answeredPostCount = 0;
    foreach ($postLabs as $qa) {
        $ans = isset($qa['answer']) ? trim((string)$qa['answer']) : '';
        if (mp_len($ans) >= 8) $answeredPostCount++;
        $postAnsConcat .= ' ' . $ans;
    }
    $reportText = isset($payload['report_text']) ? (string)$payload['report_text'] : '';
    $discussion = trim($conclusion . "\n" . (isset($payload['discussion']) ? (string)$payload['discussion'] : '') . "\n" . $postAnsConcat . "\n" . $reportText);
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

    $heuristicResult = [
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

    // Upgrade to Local Ollama LLM deep grading when available
    $llmResult = ollama_grade_report($profile, $payload, $heuristicResult);
    return $llmResult !== null ? $llmResult : $heuristicResult;
}
