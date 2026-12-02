<?php
/**
 * Modern Physics 2027 — International Verifiable Digital Certificate & Open Learner API
 * Compatible with PHP 5.5–8.x and Dual-Engine MySQL / SQLite
 *
 * Endpoints:
 *   GET  ?action=check&learner_id=...   -> Check lab completion, average score & eligibility
 *   POST ?action=register_public        -> Register an Open/Public Learner (isolated from enrolled Gradebook)
 *   POST ?action=issue                  -> Verify criteria & issue verifiable certificate code
 *   GET  ?action=verify&code=...        -> Public verification endpoint for QR Code scanning
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config.php';

function cert_out($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

$raw = file_get_contents('php://input');
$post = [];
if (!empty($raw)) {
    $dec = json_decode($raw, true);
    if (is_array($dec)) $post = $dec;
}
if (empty($post) && !empty($_POST)) {
    $post = $_POST;
}

$action = isset($_GET['action']) ? trim($_GET['action']) : (isset($post['action']) ? trim($post['action']) : '');

// Normalize lab module keys so both '1' and 'lab1_photoelectric' map to canonical competencies
function normalize_lab_key($mod) {
    $m = strtolower(trim((string)$mod));
    $map = [
        '1' => 'relativity', 'a' => 'relativity', 'relativity' => 'relativity',
        '2' => 'blackbody', 'blackbody' => 'blackbody',
        '3' => 'photoelectric', 'lab1_photoelectric' => 'photoelectric',
        '4' => 'xray_compton', 'compton' => 'xray_compton',
        '5' => 'diffraction', 'lab2_electron_diffraction' => 'diffraction',
        '6' => 'hydrogen_spectra', 'lab3_hydrogen_spectra' => 'hydrogen_spectra',
        '7' => 'quantum_tunneling', 'lab4_quantum_tunneling' => 'quantum_tunneling',
        '8' => 'zeeman', 'b' => 'zeeman', 'lab5_zeeman_effect' => 'zeeman',
        '9' => 'led_bandgap', 'lab5_led' => 'led_bandgap',
        '10' => 'radioactivity', 'lab6_radioactivity' => 'radioactivity',
        'p' => 'project'
    ];
    return isset($map[$m]) ? $map[$m] : $m;
}

function evaluate_learner_progress($pdo, $learnerId) {
    $p = MP_DB_PREFIX;

    $stStmt = $pdo->prepare("SELECT `student_id`, `full_name`, `section`, `email` FROM `{$p}students` WHERE `student_id` = ?");
    $stStmt->execute([$learnerId]);
    $student = $stStmt->fetch();

    $subStmt = $pdo->prepare("SELECT `assignment_type`, `module_id`, `ai_score`, `submitted_at` FROM `{$p}submissions` WHERE `student_id` = ?");
    $subStmt->execute([$learnerId]);
    $subs = $subStmt->fetchAll();

    $labBest = [];
    $quizBest = [];
    foreach ($subs as $row) {
        $score = (float)$row['ai_score'];
        if ($row['assignment_type'] === 'quiz') {
            $k = strtolower(trim($row['module_id']));
            if (!isset($quizBest[$k]) || $score > $quizBest[$k]) $quizBest[$k] = $score;
        } else {
            $k = normalize_lab_key($row['module_id']);
            if (!isset($labBest[$k]) || $score > $labBest[$k]) $labBest[$k] = $score;
        }
    }

    $labsCount = count($labBest);
    $quizzesCount = count($quizBest);
    $allScores = array_merge(array_values($labBest), array_values($quizBest));
    $avgScore = count($allScores) > 0 ? round(array_sum($allScores) / count($allScores), 1) : 0.0;

    // International Competency Criteria: complete all 10 virtual labs AND average score >= 70%
    $minLabsRequired = 10;
    $minAvgRequired  = 70.0;
    $eligible = ($labsCount >= $minLabsRequired && $avgScore >= $minAvgRequired);
    $distinction = $avgScore >= 85.0 ? 'With Distinction' : 'Completed';

    // Check existing issued certificate
    $cStmt = $pdo->prepare("SELECT * FROM `{$p}certificates` WHERE `learner_id` = ? ORDER BY `issued_at` DESC LIMIT 1");
    $cStmt->execute([$learnerId]);
    $existingCert = $cStmt->fetch();
    if ($existingCert && !empty($existingCert['skills_json'])) {
        $existingCert['skills'] = json_decode($existingCert['skills_json'], true);
    }

    return [
        'learner_id'        => $learnerId,
        'registered'        => (bool)$student,
        'full_name'         => $student ? $student['full_name'] : '',
        'section'           => $student ? $student['section'] : '',
        'learner_type'      => ($student && $student['section'] === 'PUBLIC') ? 'public' : 'enrolled',
        'email'             => $student ? $student['email'] : '',
        'labs_completed'    => $labsCount,
        'labs_required'     => $minLabsRequired,
        'quizzes_completed' => $quizzesCount,
        'avg_score'         => $avgScore,
        'min_avg_required'  => $minAvgRequired,
        'completed_modules' => array_keys($labBest),
        'lab_scores'        => $labBest,
        'eligible'          => $eligible,
        'distinction'       => $distinction,
        'certificate'       => $existingCert ? $existingCert : null
    ];
}

try {
    $pdo = get_pdo();
    $p = MP_DB_PREFIX;

    switch ($action) {
        // 1. CHECK ELIGIBILITY & PROGRESS
        case 'check':
            $lid = isset($_GET['learner_id']) ? trim($_GET['learner_id']) : '';
            if ($lid === '') {
                cert_out(['success' => false, 'error' => 'กรุณาระบุรหัสนักศึกษาหรือรหัสผู้เรียนทั่วไป'], 400);
            }
            $prog = evaluate_learner_progress($pdo, $lid);
            cert_out(['success' => true, 'progress' => $prog]);
            break;

        // 2. REGISTER OPEN / PUBLIC LEARNER (ISOLATED FROM ENROLLED GRADEBOOK)
        case 'register_public':
            $fullName = isset($post['full_name']) ? trim($post['full_name']) : '';
            $email    = isset($post['email']) ? trim($post['email']) : '';
            if ($fullName === '') {
                cert_out(['success' => false, 'error' => 'กรุณากรอกชื่อ-นามสกุล'], 400);
            }
            $pubId = 'PUB-' . strtoupper(substr(md5($fullName . $email . microtime(true)), 0, 6));
            db_upsert_student($pdo, $pubId, $fullName, 'PUBLIC', $email !== '' ? $email : null);
            cert_out([
                'success'    => true,
                'learner_id' => $pubId,
                'full_name'  => $fullName,
                'section'    => 'PUBLIC',
                'message'    => 'ลงทะเบียนผู้เรียนบุคคลทั่วไปสำเร็จ กรุณาเก็บรหัสนี้ไว้ใช้ส่งใบงานและรับใบเกียรติบัตร'
            ]);
            break;

        // 3. ISSUE VERIFIABLE DIGITAL CERTIFICATE
        case 'issue':
            $lid    = isset($post['learner_id']) ? trim($post['learner_id']) : '';
            $nameTh = isset($post['full_name_th']) ? trim($post['full_name_th']) : '';
            $nameEn = isset($post['full_name_en']) ? trim($post['full_name_en']) : '';
            $email  = isset($post['email']) ? trim($post['email']) : '';

            if ($lid === '') {
                cert_out(['success' => false, 'error' => 'กรุณาระบุรหัสผู้เรียน'], 400);
            }

            $prog = evaluate_learner_progress($pdo, $lid);
            if (!$prog['eligible']) {
                cert_out([
                    'success'  => false,
                    'error'    => "ยังไม่ผ่านเกณฑ์การออกเกียรติบัตร (ต้องผ่านอย่างน้อย {$prog['labs_required']} ปฏิบัติการ และคะแนนเฉลี่ย >= {$prog['min_avg_required']}% — ปัจจุบันผ่าน {$prog['labs_completed']} ปฏิบัติการ, เฉลี่ย {$prog['avg_score']}%)",
                    'progress' => $prog
                ], 403);
            }

            if ($nameTh === '') $nameTh = $prog['full_name'];
            if ($nameTh === '') {
                cert_out(['success' => false, 'error' => 'กรุณาระบุชื่อ-นามสกุลภาษาไทย'], 400);
            }

            // Return existing certificate if already issued (update English name if provided)
            if ($prog['certificate']) {
                $existing = $prog['certificate'];
                if ($nameEn !== '' && $nameEn !== $existing['full_name_en']) {
                    $upd = $pdo->prepare("UPDATE `{$p}certificates` SET `full_name_en` = ?, `full_name_th` = ? WHERE `cert_code` = ?");
                    $upd->execute([$nameEn, $nameTh, $existing['cert_code']]);
                    $existing['full_name_en'] = $nameEn;
                    $existing['full_name_th'] = $nameTh;
                }
                cert_out(['success' => true, 'already_issued' => true, 'certificate' => $existing]);
            }

            $hash4 = strtoupper(substr(md5($lid . '|RBRU-MP2027|' . date('YmdHis')), 0, 4));
            $suffix = strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $lid), -4));
            $certCode = "RBRU-MP2027-{$hash4}-{$suffix}";
            $now = date('Y-m-d H:i:s');

            $skills = [
                'Special Relativity & Lorentz Transformations',
                'Photoelectric Effect & Planck Constant',
                'Wave-Particle Duality & Electron Diffraction',
                'Hydrogen 5-Series Atomic Spectroscopy',
                'Quantum Potential Well & Tunneling',
                'Solid-State Band Gap & Nuclear Radioactivity'
            ];

            $ins = $pdo->prepare("INSERT INTO `{$p}certificates`
                (`cert_code`, `learner_id`, `full_name_th`, `full_name_en`, `learner_type`, `email`, `labs_completed`, `quizzes_completed`, `avg_score`, `distinction`, `skills_json`, `issued_at`)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute([
                $certCode, $lid, $nameTh, $nameEn !== '' ? $nameEn : null,
                $prog['learner_type'], $email !== '' ? $email : $prog['email'],
                $prog['labs_completed'], $prog['quizzes_completed'],
                $prog['avg_score'], $prog['distinction'],
                json_encode($skills, JSON_UNESCAPED_UNICODE), $now
            ]);

            cert_out([
                'success' => true,
                'already_issued' => false,
                'certificate' => [
                    'cert_code'         => $certCode,
                    'learner_id'        => $lid,
                    'full_name_th'      => $nameTh,
                    'full_name_en'      => $nameEn,
                    'learner_type'      => $prog['learner_type'],
                    'labs_completed'    => $prog['labs_completed'],
                    'quizzes_completed' => $prog['quizzes_completed'],
                    'avg_score'         => $prog['avg_score'],
                    'distinction'       => $prog['distinction'],
                    'skills'            => $skills,
                    'learning_hours'    => 30,
                    'issued_at'         => $now
                ]
            ]);
            break;

        // 4. PUBLIC VERIFICATION (QR CODE TARGET)
        case 'verify':
            $code = isset($_GET['code']) ? strtoupper(trim($_GET['code'])) : '';
            if ($code === '') {
                cert_out(['success' => false, 'verified' => false, 'error' => 'กรุณาระบุรหัสเกียรติบัตร'], 400);
            }
            $stmt = $pdo->prepare("SELECT * FROM `{$p}certificates` WHERE `cert_code` = ?");
            $stmt->execute([$code]);
            $cert = $stmt->fetch();
            if (!$cert) {
                cert_out(['success' => true, 'verified' => false, 'error' => 'ไม่พบรหัสเกียรติบัตรนี้ในระบบฐานข้อมูล มรภ.รำไพพรรณี'], 404);
            }
            $cert['skills'] = !empty($cert['skills_json']) ? json_decode($cert['skills_json'], true) : [];
            $cert['learning_hours'] = 30;
            cert_out(['success' => true, 'verified' => true, 'certificate' => $cert]);
            break;

        default:
            cert_out([
                'service' => 'Modern Physics 2027 Verifiable Certificate API',
                'endpoints' => [
                    'GET  ?action=check&learner_id={id}',
                    'POST ?action=register_public',
                    'POST ?action=issue',
                    'GET  ?action=verify&code={cert_code}'
                ]
            ]);
            break;
    }
} catch (Exception $e) {
    cert_out(['success' => false, 'error' => $e->getMessage()], 500);
}
