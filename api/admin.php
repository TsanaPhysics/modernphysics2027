<?php
/**
 * Modern Physics 2027 — Instructor Back-Office Admin CMS API
 * Full CRUD (Students, Exam Scores, Submissions, Human-in-the-Loop AI Grading, Certificates)
 * Compatible with PHP 5.5–8.x and Dual-Engine MySQL / SQLite
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Admin-Key, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/ai_grader.php';

function admin_out($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function get_admin_password() {
    $cfgFile = __DIR__ . '/config.local.php';
    if (is_file($cfgFile)) {
        $cfg = include $cfgFile;
        if (is_array($cfg) && !empty($cfg['admin_pass'])) {
            return (string)$cfg['admin_pass'];
        }
    }
    return 'AdminPhysiK66';
}

$raw = file_get_contents('php://input');
$post = [];
if (!empty($raw)) {
    $dec = json_decode($raw, true);
    if (is_array($dec)) $post = $dec;
}
if (empty($post) && !empty($_POST)) $post = $_POST;

$action = isset($_GET['action']) ? trim($_GET['action']) : (isset($post['action']) ? trim($post['action']) : '');
$expectedPass = get_admin_password();

// Read key from header, GET, or POST
$providedKey = '';
if (isset($_SERVER['HTTP_X_ADMIN_KEY'])) $providedKey = trim($_SERVER['HTTP_X_ADMIN_KEY']);
elseif (isset($post['admin_key'])) $providedKey = trim($post['admin_key']);
elseif (isset($_GET['admin_key'])) $providedKey = trim($_GET['admin_key']);

if ($action === 'login') {
    $pw = isset($post['password']) ? trim($post['password']) : $providedKey;
    if ($pw !== $expectedPass) {
        admin_out(['success' => false, 'error' => 'รหัสผ่านผู้สอนไม่ถูกต้อง'], 401);
    }
    admin_out(['success' => true, 'message' => 'เข้าสู่ระบบหลังบ้านผู้สอนสำเร็จ']);
}

// All other endpoints require valid instructor password
if ($providedKey !== $expectedPass) {
    admin_out(['success' => false, 'error' => 'กรุณาเข้าสู่ระบบผู้สอนก่อนดำเนินการ (Unauthorized)'], 401);
}

try {
    $pdo = get_pdo();
    $p = MP_DB_PREFIX;

    switch ($action) {
        // 1. FULL OVERVIEW (STUDENTS + EXAM SCORES + SUBMISSIONS + CERTIFICATES)
        case 'overview':
            db_seed_demo($pdo, false);
            $students = $pdo->query("SELECT * FROM `{$p}students` ORDER BY `section` ASC, `student_id` ASC")->fetchAll();
            $exams = [];
            foreach ($pdo->query("SELECT * FROM `{$p}exam_scores`")->fetchAll() as $e) {
                $exams[$e['student_id']] = $e;
            }
            $subs = $pdo->query("SELECT sub.*, st.full_name FROM `{$p}submissions` sub LEFT JOIN `{$p}students` st ON sub.student_id = st.student_id ORDER BY sub.submitted_at DESC LIMIT 200")->fetchAll();
            $certs = $pdo->query("SELECT * FROM `{$p}certificates` ORDER BY `issued_at` DESC")->fetchAll();

            // Enrich students with Pre/Post/Exam scores
            foreach ($students as &$st) {
                $sid = $st['student_id'];
                $ex = isset($exams[$sid]) ? $exams[$sid] : null;
                $st['midterm'] = $ex ? (float)$ex['midterm'] : 0.0;
                $st['final']   = $ex ? (float)$ex['final'] : 0.0;
                $st['conduct'] = $ex ? (float)$ex['conduct'] : 10.0;

                $preQ = $pdo->prepare("SELECT MAX(ai_score) as s FROM `{$p}submissions` WHERE `student_id` = ? AND `assignment_type` = 'pretest'");
                $preQ->execute([$sid]);
                $pr = $preQ->fetch();
                $postQ = $pdo->prepare("SELECT MAX(ai_score) as s FROM `{$p}submissions` WHERE `student_id` = ? AND `assignment_type` = 'posttest'");
                $postQ->execute([$sid]);
                $po = $postQ->fetch();

                $st['pretest'] = ($pr && $pr['s'] !== null) ? round((float)$pr['s'], 1) : null;
                $st['posttest'] = ($po && $po['s'] !== null) ? round((float)$po['s'], 1) : null;
                $st['hake_g'] = ($st['pretest'] !== null && $st['posttest'] !== null && $st['pretest'] < 100)
                    ? round(($st['posttest'] - $st['pretest']) / (100 - $st['pretest']), 3) : null;
                $st['pin_code'] = get_student_pin($pdo, $sid);
            }
            unset($st);

            admin_out([
                'success'      => true,
                'driver'       => db_driver($pdo),
                'students'     => $students,
                'submissions'  => $subs,
                'certificates' => $certs,
                'lab_settings' => get_all_lab_settings($pdo)
            ]);
            break;

        // 1B. SET / RESET STUDENT 4-DIGIT PIN
        case 'save_pin':
            $sid = isset($post['student_id']) ? trim($post['student_id']) : '';
            $pin = isset($post['pin_code']) ? trim($post['pin_code']) : '';
            if ($sid === '') admin_out(['success' => false, 'error' => 'กรุณาระบุ student_id'], 400);
            $activePin = set_student_pin($pdo, $sid, $pin);
            admin_out(['success' => true, 'student_id' => $sid, 'pin_code' => $activePin, 'message' => "อัปเดตรหัส PIN ของ {$sid} เป็น {$activePin} สำเร็จ"]);
            break;

        // 1C. SAVE LAB DEADLINE & OPEN/CLOSE STATUS (LABS 1-10)
        case 'save_lab_settings':
            $items = isset($post['settings']) && is_array($post['settings']) ? $post['settings'] : [];
            if (empty($items) && isset($post['lab_id'])) {
                $items = [[
                    'lab_id' => $post['lab_id'],
                    'is_open' => isset($post['is_open']) ? (int)$post['is_open'] : 1,
                    'due_date' => isset($post['due_date']) ? trim($post['due_date']) : ''
                ]];
            }
            foreach ($items as $it) {
                $lid = isset($it['lab_id']) ? trim((string)$it['lab_id']) : '';
                if (!preg_match('/^(10|[1-9])$/', $lid)) continue;
                $isOpen = isset($it['is_open']) ? ((int)$it['is_open'] ? 1 : 0) : 1;
                $due = isset($it['due_date']) ? trim((string)$it['due_date']) : '';
                $chk = $pdo->prepare("SELECT `lab_id` FROM `{$p}lab_settings` WHERE `lab_id` = ?");
                $chk->execute([$lid]);
                if ($chk->fetch()) {
                    $pdo->prepare("UPDATE `{$p}lab_settings` SET `is_open` = ?, `due_date` = ?, `updated_at` = CURRENT_TIMESTAMP WHERE `lab_id` = ?")->execute([$isOpen, $due, $lid]);
                } else {
                    $pdo->prepare("INSERT INTO `{$p}lab_settings` (`lab_id`, `is_open`, `due_date`) VALUES (?, ?, ?)")->execute([$lid, $isOpen, $due]);
                }
            }
            admin_out(['success' => true, 'settings' => get_all_lab_settings($pdo), 'message' => 'บันทึกกำหนดการส่งงานทั้ง 10 ปฏิบัติการเรียบร้อยแล้ว']);
            break;

        // 2. ADD / EDIT STUDENT & EXAM SCORES
        case 'save_student':
            $sid     = isset($post['student_id']) ? trim($post['student_id']) : '';
            $name    = isset($post['full_name']) ? trim($post['full_name']) : '';
            $section = isset($post['section']) ? trim($post['section']) : 'Sec.1';
            $mid     = isset($post['midterm']) ? (float)$post['midterm'] : 0.0;
            $fin     = isset($post['final']) ? (float)$post['final'] : 0.0;
            $cond    = isset($post['conduct']) ? (float)$post['conduct'] : 10.0;

            if ($sid === '' || $name === '') {
                admin_out(['success' => false, 'error' => 'กรุณาระบุรหัสนักศึกษาและชื่อ-นามสกุล'], 400);
            }
            db_upsert_student($pdo, $sid, $name, $section, null);

            $chk = $pdo->prepare("SELECT `student_id` FROM `{$p}exam_scores` WHERE `student_id` = ?");
            $chk->execute([$sid]);
            if ($chk->fetch()) {
                $upd = $pdo->prepare("UPDATE `{$p}exam_scores` SET `midterm` = ?, `final` = ?, `conduct` = ?, `updated_at` = CURRENT_TIMESTAMP WHERE `student_id` = ?");
                $upd->execute([$mid, $fin, $cond, $sid]);
            } else {
                $ins = $pdo->prepare("INSERT INTO `{$p}exam_scores` (`student_id`, `midterm`, `final`, `conduct`) VALUES (?, ?, ?, ?)");
                $ins->execute([$sid, $mid, $fin, $cond]);
            }
            admin_out(['success' => true, 'message' => "บันทึกข้อมูลนักศึกษา {$sid} ({$name}) สำเร็จ"]);
            break;

        // 3. DELETE STUDENT
        case 'delete_student':
            $sid = isset($post['student_id']) ? trim($post['student_id']) : '';
            if ($sid === '') admin_out(['success' => false, 'error' => 'กรุณาระบุ student_id'], 400);
            $pdo->prepare("DELETE FROM `{$p}submissions` WHERE `student_id` = ?")->execute([$sid]);
            $pdo->prepare("DELETE FROM `{$p}exam_scores` WHERE `student_id` = ?")->execute([$sid]);
            $pdo->prepare("DELETE FROM `{$p}students` WHERE `student_id` = ?")->execute([$sid]);
            admin_out(['success' => true, 'message' => "ลบนักศึกษารหัส {$sid} เรียบร้อยแล้ว"]);
            break;

        // 4. HUMAN-IN-THE-LOOP GRADING (INSTRUCTOR EDIT OR RE-RUN AI)
        case 'grade_submission':
            $subId = isset($post['submission_id']) ? (int)$post['submission_id'] : 0;
            if ($subId <= 0) admin_out(['success' => false, 'error' => 'Invalid submission_id'], 400);

            if (!empty($post['regrade_ai'])) {
                $sStmt = $pdo->prepare("SELECT * FROM `{$p}submissions` WHERE `id` = ?");
                $sStmt->execute([$subId]);
                $sub = $sStmt->fetch();
                if (!$sub) admin_out(['success' => false, 'error' => 'ไม่พบรายการส่งงาน'], 404);
                $payload = json_decode($sub['payload_json'], true);
                if (!is_array($payload)) $payload = [];
                $eval = ai_grade_worksheet($sub['module_id'], $payload);
                $upd = $pdo->prepare("UPDATE `{$p}submissions` SET `ai_score` = ?, `ai_rubric_json` = ?, `ai_feedback` = ?, `ai_model` = ?, `ai_graded_at` = CURRENT_TIMESTAMP WHERE `id` = ?");
                $upd->execute([$eval['total_score'], json_encode($eval['rubric'], JSON_UNESCAPED_UNICODE), $eval['feedback'], $eval['model'], $subId]);
                admin_out(['success' => true, 'message' => "ให้ AI ตรวจใหม่เรียบร้อย ({$eval['total_score']}/100)", 'evaluation' => $eval]);
            }

            $tScore = isset($post['teacher_score']) && $post['teacher_score'] !== '' ? (float)$post['teacher_score'] : null;
            $tFb    = isset($post['teacher_feedback']) ? trim($post['teacher_feedback']) : '';
            $status = isset($post['status']) && in_array($post['status'], ['submitted', 'graded', 'resubmit'], true) ? $post['status'] : 'graded';
            $applyGroup = !empty($post['apply_to_group']);

            if ($applyGroup) {
                $curStmt = $pdo->prepare("SELECT `module_id`, `title`, `submitted_at` FROM `{$p}submissions` WHERE `id` = ?");
                $curStmt->execute([$subId]);
                $cur = $curStmt->fetch();
                if ($cur) {
                    $updG = $pdo->prepare("UPDATE `{$p}submissions` SET `teacher_score` = ?, `teacher_feedback` = ?, `status` = ?, `graded_at` = CURRENT_TIMESTAMP WHERE `module_id` = ? AND `title` = ? AND `submitted_at` = ?");
                    $updG->execute([$tScore, $tFb, $status, $cur['module_id'], $cur['title'], $cur['submitted_at']]);
                    $cnt = $updG->rowCount();
                    admin_out(['success' => true, 'message' => "บันทึกคะแนนและ Feedback ของอาจารย์ให้สมาชิกทั้งกลุ่ม ({$cnt} คน) สำเร็จ"]);
                }
            }

            $upd = $pdo->prepare("UPDATE `{$p}submissions` SET `teacher_score` = ?, `teacher_feedback` = ?, `status` = ?, `graded_at` = CURRENT_TIMESTAMP WHERE `id` = ?");
            $upd->execute([$tScore, $tFb, $status, $subId]);
            admin_out(['success' => true, 'message' => "บันทึกคะแนนและ Feedback ของอาจารย์สำหรับรายการ #{$subId} สำเร็จ"]);
            break;

        // 4B. SECURE DOWNLOAD OF STUDENT UPLOADED REPORT FILE (INSTRUCTOR ONLY)
        case 'download':
            $file = isset($_GET['file']) ? basename(trim($_GET['file'])) : '';
            $path = __DIR__ . '/../data/uploads/' . $file;
            if ($file === '' || !is_file($path) || !is_readable($path)) {
                admin_out(['success' => false, 'error' => 'ไม่พบไฟล์รายงานที่ต้องการ'], 404);
            }
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            $mimes = [
                'pdf' => 'application/pdf',
                'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'txt' => 'text/plain; charset=utf-8',
                'md' => 'text/plain; charset=utf-8',
                'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png'
            ];
            header('Content-Type: ' . (isset($mimes[$ext]) ? $mimes[$ext] : 'application/octet-stream'));
            header('Content-Disposition: inline; filename="' . $file . '"');
            header('Content-Length: ' . filesize($path));
            readfile($path);
            exit;

        // 5. DELETE SUBMISSION
        case 'delete_submission':
            $subId = isset($post['submission_id']) ? (int)$post['submission_id'] : 0;
            if ($subId <= 0) admin_out(['success' => false, 'error' => 'Invalid submission_id'], 400);
            $pdo->prepare("DELETE FROM `{$p}submissions` WHERE `id` = ?")->execute([$subId]);
            admin_out(['success' => true, 'message' => "ลบรายการส่งงาน #{$subId} เรียบร้อย"]);
            break;

        // 6. REVOKE / DELETE CERTIFICATE
        case 'delete_certificate':
            $code = isset($post['cert_code']) ? trim($post['cert_code']) : '';
            if ($code === '') admin_out(['success' => false, 'error' => 'Invalid cert_code'], 400);
            $pdo->prepare("DELETE FROM `{$p}certificates` WHERE `cert_code` = ?")->execute([$code]);
            admin_out(['success' => true, 'message' => "เพิกถอนใบเกียรติบัตร {$code} เรียบร้อย"]);
            break;

        default:
            admin_out(['success' => false, 'error' => 'Unknown action'], 400);
    }
} catch (Exception $e) {
    admin_out(['success' => false, 'error' => $e->getMessage()], 500);
}
