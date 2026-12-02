<?php
/**
 * Modern Physics 2027 - Database Configuration & Dual-Engine PDO Provider
 * Course 4012920: Modern Physics, Rambhai Barni Rajabhat University (RBRU)
 * 
 * Supports Local XAMPP MySQL, Production University Host, and Automatic SQLite Fallback.
 * Conforms to 'ai-grading-report-architect' and 'globe2027-system-architect'.
 */

// Enable error logging while suppressing raw output in production
error_reporting(E_ALL & ~E_NOTICE);
ini_set('display_errors', '0');

define('MP_DB_PREFIX', 'mp2027_');
define('MP_SQLITE_PATH', __DIR__ . '/../data/modernphysics2027.db');

/**
 * Returns a configured PDO instance with automatic multi-environment fallback.
 * 1. Checks university production server (if host matches)
 * 2. Attempts local MySQL / MariaDB via XAMPP socket or TCP
 * 3. Falls back gracefully to SQLite database in data/
 *
 * @return PDO
 */
function get_pdo() {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $db_name = 'modernphysics2027';
    $db_user = 'root';
    $db_pass = '';
    $host = isset($_SERVER['HTTP_HOST']) ? strtolower($_SERVER['HTTP_HOST']) : '';

    // Strategy 0: Production University Server MySQL (via untracked api/config.local.php)
    $localCfgFile = __DIR__ . '/config.local.php';
    if (is_file($localCfgFile)) {
        $cfg = include $localCfgFile;
        $prodHosts = (isset($cfg['prod_hosts']) && is_array($cfg['prod_hosts'])) ? $cfg['prod_hosts'] : [];
        $isProd = ($host !== '' && in_array($host, $prodHosts, true)) || !file_exists('/Applications/XAMPP/xamppfiles');
        if ($isProd && is_array($cfg)) {
            $pHost = isset($cfg['host']) ? $cfg['host'] : 'localhost';
            $pUser = isset($cfg['user']) ? $cfg['user'] : '';
            $passes = (isset($cfg['pass_candidates']) && is_array($cfg['pass_candidates']))
                ? $cfg['pass_candidates']
                : [isset($cfg['pass']) ? $cfg['pass'] : ''];
            $candidates = (isset($cfg['db_candidates']) && is_array($cfg['db_candidates'])) ? $cfg['db_candidates'] : ['chewa'];
            foreach ($candidates as $candDb) {
                foreach ($passes as $pPass) {
                    try {
                        $dsn = "mysql:host={$pHost};dbname={$candDb};charset=utf8mb4";
                        $pdo = new PDO($dsn, $pUser, $pPass, [
                            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                            PDO::ATTR_TIMEOUT => 3
                        ]);
                        ensure_schema($pdo);
                        return $pdo;
                    } catch (Exception $e) {
                        // Try next password / database candidate
                    }
                }
            }
        }
    }

    // Strategy 1: Local MySQL via Unix Socket (XAMPP standard)
    $socket = '/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock';
    if (file_exists($socket) && @is_readable($socket)) {
        try {
            $dsn = "mysql:unix_socket={$socket};dbname={$db_name};charset=utf8mb4";
            $pdo = new PDO($dsn, $db_user, $db_pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_TIMEOUT => 2
            ]);
            ensure_schema($pdo);
            return $pdo;
        } catch (Exception $e) {
            // If database not found, try to create it
            if ($e->getCode() == 1049) {
                try {
                    $init_pdo = new PDO("mysql:unix_socket={$socket};charset=utf8mb4", $db_user, $db_pass);
                    $init_pdo->exec("CREATE DATABASE IF NOT EXISTS `{$db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                    $pdo = new PDO("mysql:unix_socket={$socket};dbname={$db_name};charset=utf8mb4", $db_user, $db_pass, [
                        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
                    ]);
                    ensure_schema($pdo);
                    return $pdo;
                } catch (Exception $ex) {
                    // Fallthrough to SQLite
                }
            }
        }
    }

    // Strategy 2: Local MySQL via TCP 127.0.0.1
    try {
        $dsn = "mysql:host=127.0.0.1;port=3306;dbname={$db_name};charset=utf8mb4";
        $pdo = new PDO($dsn, $db_user, $db_pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 2
        ]);
        ensure_schema($pdo);
        return $pdo;
    } catch (Exception $e) {
        // Fallthrough to SQLite
    }

    // Strategy 3: Automatic SQLite Fallback (Zero-configuration & High Reliability)
    $db_dir = dirname(MP_SQLITE_PATH);
    if (!is_dir($db_dir)) {
        @mkdir($db_dir, 0777, true);
    }
    
    $dsn = "sqlite:" . MP_SQLITE_PATH;
    $pdo = new PDO($dsn, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
    $pdo->exec("PRAGMA foreign_keys = ON;");
    $pdo->exec("PRAGMA busy_timeout = 5000;");
    ensure_schema($pdo);
    return $pdo;
}

/**
 * Returns the current driver name ('mysql' or 'sqlite')
 */
function db_driver($pdo) {
    return $pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
}

/**
 * Ensures table schemas and views exist in the database without destroying existing data.
 */
function ensure_schema($pdo) {
    $driver = db_driver($pdo);
    $p = MP_DB_PREFIX;

    if ($driver === 'sqlite') {
        // 1. Students Table
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}students` (
            `student_id` TEXT PRIMARY KEY,
            `full_name` TEXT NOT NULL,
            `section` TEXT DEFAULT 'SC401',
            `email` TEXT,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // 2. Submissions Table
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}submissions` (
            `id` INTEGER PRIMARY KEY AUTOINCREMENT,
            `student_id` TEXT NOT NULL,
            `assignment_type` TEXT NOT NULL DEFAULT 'worksheet',
            `module_id` TEXT NOT NULL,
            `title` TEXT NOT NULL,
            `auto_score` REAL DEFAULT 0,
            `ai_score` REAL DEFAULT 0,
            `ai_rubric_json` TEXT,
            `ai_feedback` TEXT,
            `ai_model` TEXT DEFAULT 'mp-ai-rubric-v2',
            `ai_graded_at` TIMESTAMP,
            `payload_json` TEXT,
            `student_note` TEXT,
            `teacher_score` REAL DEFAULT NULL,
            `teacher_feedback` TEXT,
            `status` TEXT DEFAULT 'submitted',
            `submitted_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            `graded_at` TIMESTAMP,
            FOREIGN KEY (`student_id`) REFERENCES `{$p}students`(`student_id`) ON DELETE CASCADE
        )");

        // 3. AI Class Analysis Reports Table
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}ai_reports` (
            `id` INTEGER PRIMARY KEY AUTOINCREMENT,
            `report_scope` TEXT NOT NULL DEFAULT 'class_overall',
            `academic_year` TEXT DEFAULT '2569-2570',
            `semester` INTEGER DEFAULT 2,
            `total_students` INTEGER DEFAULT 0,
            `submitted_students` INTEGER DEFAULT 0,
            `avg_score` REAL DEFAULT 0,
            `sd_score` REAL DEFAULT 0,
            `min_score` REAL DEFAULT 0,
            `max_score` REAL DEFAULT 0,
            `pass_rate` REAL DEFAULT 0,
            `summary_json` TEXT,
            `narrative_text` TEXT,
            `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // 4. Certificates Table (Verifiable Bilingual Micro-Credentials)
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}certificates` (
            `cert_code` TEXT PRIMARY KEY,
            `learner_id` TEXT NOT NULL,
            `full_name_th` TEXT NOT NULL,
            `full_name_en` TEXT,
            `learner_type` TEXT DEFAULT 'enrolled',
            `email` TEXT,
            `labs_completed` INTEGER DEFAULT 0,
            `quizzes_completed` INTEGER DEFAULT 0,
            `avg_score` REAL DEFAULT 0,
            `distinction` TEXT DEFAULT 'Completed',
            `skills_json` TEXT,
            `issued_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // 4B. Instructor Exam Scores Table (Midterm 25, Final 30, Conduct 10)
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}exam_scores` (
            `student_id` TEXT PRIMARY KEY,
            `midterm` REAL DEFAULT 0,
            `final` REAL DEFAULT 0,
            `conduct` REAL DEFAULT 10,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // 4C. Student 4-Digit PIN Table
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}student_pins` (
            `student_id` TEXT PRIMARY KEY,
            `pin_code` TEXT NOT NULL,
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // 4D. Lab Deadlines & Open/Close Settings Table (Labs 1-10)
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}lab_settings` (
            `lab_id` TEXT PRIMARY KEY,
            `is_open` INTEGER DEFAULT 1,
            `due_date` TEXT DEFAULT '',
            `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");

        // 5. Student Summary View
        $pdo->exec("CREATE VIEW IF NOT EXISTS `vw_{$p}student_summary` AS
            SELECT 
                s.student_id,
                s.full_name,
                s.section,
                COUNT(sub.id) AS total_submissions,
                COALESCE(AVG(sub.ai_score), 0) AS avg_ai_score,
                COALESCE(MAX(sub.ai_score), 0) AS max_ai_score,
                MAX(sub.submitted_at) AS last_submitted_at
            FROM `{$p}students` s
            LEFT JOIN `{$p}submissions` sub ON s.student_id = sub.student_id
            GROUP BY s.student_id, s.full_name, s.section
        ");
    } else {
        // MySQL Engine
        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}students` (
            `student_id` VARCHAR(20) NOT NULL PRIMARY KEY,
            `full_name` VARCHAR(150) NOT NULL,
            `section` VARCHAR(50) DEFAULT 'SC401',
            `email` VARCHAR(150) DEFAULT NULL,
            `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
            `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}submissions` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `student_id` VARCHAR(20) NOT NULL,
            `assignment_type` VARCHAR(50) NOT NULL DEFAULT 'worksheet',
            `module_id` VARCHAR(100) NOT NULL,
            `title` VARCHAR(255) NOT NULL,
            `auto_score` DECIMAL(5,2) DEFAULT 0,
            `ai_score` DECIMAL(5,2) DEFAULT 0,
            `ai_rubric_json` LONGTEXT,
            `ai_feedback` TEXT,
            `ai_model` VARCHAR(100) DEFAULT 'mp-ai-rubric-v2',
            `ai_graded_at` DATETIME DEFAULT NULL,
            `payload_json` LONGTEXT,
            `student_note` TEXT,
            `teacher_score` DECIMAL(5,2) DEFAULT NULL,
            `teacher_feedback` TEXT,
            `status` ENUM('submitted','graded','resubmit') DEFAULT 'submitted',
            `submitted_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
            `graded_at` DATETIME DEFAULT NULL,
            INDEX (`student_id`),
            INDEX (`module_id`),
            FOREIGN KEY (`student_id`) REFERENCES `{$p}students`(`student_id`) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}ai_reports` (
            `id` INT AUTO_INCREMENT PRIMARY KEY,
            `report_scope` VARCHAR(100) NOT NULL DEFAULT 'class_overall',
            `academic_year` VARCHAR(50) DEFAULT '2569-2570',
            `semester` INT DEFAULT 2,
            `total_students` INT DEFAULT 0,
            `submitted_students` INT DEFAULT 0,
            `avg_score` DECIMAL(5,2) DEFAULT 0,
            `sd_score` DECIMAL(5,2) DEFAULT 0,
            `min_score` DECIMAL(5,2) DEFAULT 0,
            `max_score` DECIMAL(5,2) DEFAULT 0,
            `pass_rate` DECIMAL(5,2) DEFAULT 0,
            `summary_json` LONGTEXT,
            `narrative_text` LONGTEXT,
            `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}certificates` (
            `cert_code` VARCHAR(40) NOT NULL PRIMARY KEY,
            `learner_id` VARCHAR(30) NOT NULL,
            `full_name_th` VARCHAR(180) NOT NULL,
            `full_name_en` VARCHAR(180) DEFAULT NULL,
            `learner_type` VARCHAR(20) DEFAULT 'enrolled',
            `email` VARCHAR(150) DEFAULT NULL,
            `labs_completed` INT DEFAULT 0,
            `quizzes_completed` INT DEFAULT 0,
            `avg_score` DECIMAL(5,2) DEFAULT 0,
            `distinction` VARCHAR(40) DEFAULT 'Completed',
            `skills_json` TEXT,
            `issued_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
            INDEX (`learner_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}exam_scores` (
            `student_id` VARCHAR(30) NOT NULL PRIMARY KEY,
            `midterm` DECIMAL(5,2) DEFAULT 0,
            `final` DECIMAL(5,2) DEFAULT 0,
            `conduct` DECIMAL(5,2) DEFAULT 10,
            `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}student_pins` (
            `student_id` VARCHAR(30) NOT NULL PRIMARY KEY,
            `pin_code` VARCHAR(16) NOT NULL,
            `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE TABLE IF NOT EXISTS `{$p}lab_settings` (
            `lab_id` VARCHAR(20) NOT NULL PRIMARY KEY,
            `is_open` TINYINT(1) DEFAULT 1,
            `due_date` VARCHAR(32) DEFAULT '',
            `updated_at` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        $pdo->exec("CREATE OR REPLACE VIEW `vw_{$p}student_summary` AS
            SELECT 
                s.student_id,
                s.full_name,
                s.section,
                COUNT(sub.id) AS total_submissions,
                COALESCE(AVG(sub.ai_score), 0) AS avg_ai_score,
                COALESCE(MAX(sub.ai_score), 0) AS max_ai_score,
                MAX(sub.submitted_at) AS last_submitted_at
            FROM `{$p}students` s
            LEFT JOIN `{$p}submissions` sub ON s.student_id = sub.student_id
            GROUP BY s.student_id, s.full_name, s.section
        ");
    }
}

/**
 * Upsert a student record safely across MySQL and SQLite.
 */
function db_upsert_student($pdo, $student_id, $full_name, $section = 'SC401', $email = null) {
    $driver = db_driver($pdo);
    $p = MP_DB_PREFIX;

    if ($driver === 'sqlite') {
        // Compatible with all SQLite 3.x versions (including SQLite 3.7 on PHP 5.5)
        $chk = $pdo->prepare("SELECT `student_id` FROM `{$p}students` WHERE `student_id` = ?");
        $chk->execute([$student_id]);
        if ($chk->fetch()) {
            $stmt = $pdo->prepare("UPDATE `{$p}students` SET `full_name` = ?, `section` = ?, `email` = COALESCE(?, `email`), `updated_at` = CURRENT_TIMESTAMP WHERE `student_id` = ?");
            return $stmt->execute([$full_name, $section, $email, $student_id]);
        } else {
            $stmt = $pdo->prepare("INSERT INTO `{$p}students` (`student_id`, `full_name`, `section`, `email`, `created_at`, `updated_at`) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)");
            return $stmt->execute([$student_id, $full_name, $section, $email]);
        }
    } else {
        $stmt = $pdo->prepare("INSERT INTO `{$p}students` (`student_id`, `full_name`, `section`, `email`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, NOW(), NOW())
            ON DUPLICATE KEY UPDATE
                `full_name` = VALUES(`full_name`),
                `section` = VALUES(`section`),
                `email` = COALESCE(VALUES(`email`), `email`),
                `updated_at` = NOW()");
        return $stmt->execute([$student_id, $full_name, $section, $email]);
    }
}

/**
 * Official Enrolled Student Roster — Course 4012920-62 Modern Physics Sec. 1 (Semester 2/2569)
 * 20 Students, General Science (B.Ed.), Rambhai Barni Rajabhat University (RBRU)
 */
function get_official_roster_2569() {
    return [
        ['6614611001', 'นางสาวกนกวรรณ พึ่งฉ่ำ', 'Sec.1'],
        ['6614611002', 'นางสาวกาญจน์สณี ทรงศรี', 'Sec.1'],
        ['6614611003', 'นางสาวกิติยา แสงทอง', 'Sec.1'],
        ['6614611004', 'นางสาวชุลีขวัญ คนขยัน', 'Sec.1'],
        ['6614611005', 'นางสาวณัฐณิชา นาคาพยัคฆ์', 'Sec.1'],
        ['6614611006', 'นางสาวณัฐวรรณ คำกอก', 'Sec.1'],
        ['6614611007', 'นางสาวเณศรา โพธิ์นิล', 'Sec.1'],
        ['6614611009', 'นางสาวธันยธรณ์ หมั่นกู้', 'Sec.1'],
        ['6614611010', 'นางสาวธิชานันท์ นนเทศา', 'Sec.1'],
        ['6614611011', 'นางสาวนภัสนา วงศ์จันทร์', 'Sec.1'],
        ['6614611012', 'นางสาวพรทิพย์ บรรณสาร', 'Sec.1'],
        ['6614611013', 'นางสาวพัชรา พรมจีน', 'Sec.1'],
        ['6614611014', 'นางสาวภัทริดา เจ๊ะมัด', 'Sec.1'],
        ['6614611015', 'นายมนตรี จันทร์เทศ', 'Sec.1'],
        ['6614611018', 'นายอชิระ สราภิรมย์', 'Sec.1'],
        ['6614611019', 'นายอุดมชัย บุตรอุดม', 'Sec.1'],
        ['6614611021', 'นางสาวจิฬาภรณ์ อภิบาลศรี', 'Sec.1'],
        ['6614611024', 'นายมงคล ศรีสมบัติ', 'Sec.1'],
        ['6614611025', 'นางสาววาสินี สุวรรณา', 'Sec.1'],
        ['6614611029', 'นางสาวรัตมณี เถาวัลณีย์', 'Sec.1']
    ];
}

function db_seed_demo($pdo, $cleanDemo = false) {
    $p = MP_DB_PREFIX;
    if ($cleanDemo) {
        $demoIds = ['661412001', '661412002', '661412003', '661412004', '661412005', '661412006', '661412999'];
        $in = implode(',', array_fill(0, count($demoIds), '?'));
        $pdo->prepare("DELETE FROM `{$p}submissions` WHERE `student_id` IN ({$in})")->execute($demoIds);
        $pdo->prepare("DELETE FROM `{$p}students` WHERE `student_id` IN ({$in})")->execute($demoIds);
    }

    foreach (get_official_roster_2569() as $s) {
        db_upsert_student($pdo, $s[0], $s[1], $s[2], null);
    }
}

/**
 * Returns the active 4-digit PIN for a student (custom PIN if set, otherwise last 4 chars of student_id).
 */
function get_student_pin($pdo, $studentId) {
    $p = MP_DB_PREFIX;
    $sid = trim((string)$studentId);
    $stmt = $pdo->prepare("SELECT `pin_code` FROM `{$p}student_pins` WHERE `student_id` = ?");
    $stmt->execute([$sid]);
    $row = $stmt->fetch();
    if ($row && trim((string)$row['pin_code']) !== '') {
        return trim((string)$row['pin_code']);
    }
    return strlen($sid) >= 4 ? substr($sid, -4) : $sid;
}

/**
 * Verifies a student's 4-digit PIN (case-insensitive for PUB-* open learners).
 */
function verify_student_pin($pdo, $studentId, $providedPin) {
    $expected = get_student_pin($pdo, $studentId);
    $pin = trim((string)$providedPin);
    if ($pin === '') return false;
    return strcasecmp($expected, $pin) === 0;
}

/**
 * Sets or resets a student's PIN (PHP 5.5 + SQLite 3.7 safe SELECT-then-UPDATE/INSERT).
 */
function set_student_pin($pdo, $studentId, $newPin) {
    $p = MP_DB_PREFIX;
    $sid = trim((string)$studentId);
    $pin = trim((string)$newPin);
    if ($pin === '') {
        $pdo->prepare("DELETE FROM `{$p}student_pins` WHERE `student_id` = ?")->execute([$sid]);
        return get_student_pin($pdo, $sid);
    }
    $chk = $pdo->prepare("SELECT `student_id` FROM `{$p}student_pins` WHERE `student_id` = ?");
    $chk->execute([$sid]);
    if ($chk->fetch()) {
        $pdo->prepare("UPDATE `{$p}student_pins` SET `pin_code` = ?, `updated_at` = CURRENT_TIMESTAMP WHERE `student_id` = ?")->execute([$pin, $sid]);
    } else {
        $pdo->prepare("INSERT INTO `{$p}student_pins` (`student_id`, `pin_code`) VALUES (?, ?)")->execute([$sid, $pin]);
    }
    return $pin;
}

/**
 * Fetches lab open/close and deadline settings for all 10 required labs.
 */
function get_all_lab_settings($pdo) {
    $p = MP_DB_PREFIX;
    $defaults = [];
    for ($i = 1; $i <= 10; $i++) {
        $k = (string)$i;
        $defaults[$k] = ['lab_id' => $k, 'is_open' => 1, 'due_date' => ''];
    }
    $rows = $pdo->query("SELECT `lab_id`, `is_open`, `due_date` FROM `{$p}lab_settings`")->fetchAll();
    foreach ($rows as $r) {
        $k = trim((string)$r['lab_id']);
        if (isset($defaults[$k])) {
            $defaults[$k] = [
                'lab_id' => $k,
                'is_open' => (int)$r['is_open'],
                'due_date' => trim((string)$r['due_date'])
            ];
        }
    }
    return $defaults;
}
