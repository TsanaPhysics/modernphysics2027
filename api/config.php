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
            $pPass = isset($cfg['pass']) ? $cfg['pass'] : '';
            $candidates = (isset($cfg['db_candidates']) && is_array($cfg['db_candidates'])) ? $cfg['db_candidates'] : ['chewa'];
            foreach ($candidates as $candDb) {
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
                    // Try next candidate database name, or fall back to SQLite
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

        // 4. Student Summary View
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
 * Populates sample cohort data (RBRU General Science 4th Year Cohort)
 * for immediate testing and production readiness.
 */
function db_seed_demo($pdo) {
    $p = MP_DB_PREFIX;
    $students = [
        ['661412001', 'นายกิตติศักดิ์ พรหมมินทร์', 'SC401', 'kittisak.p@rbru.ac.th'],
        ['661412002', 'นางสาวจินตนาการ วงศ์สุวรรณ', 'SC401', 'jintanakarn.w@rbru.ac.th'],
        ['661412003', 'นายชลทิศ ภักดีรัตน์', 'SC401', 'chontit.p@rbru.ac.th'],
        ['661412004', 'นางสาวณิชานันท์ รัตนโชติ', 'SC401', 'nichanan.r@rbru.ac.th'],
        ['661412005', 'นายธีรภัทร สมบูรณ์', 'SC401', 'theerapat.s@rbru.ac.th'],
        ['661412006', 'นางสาวพรชนก สันติสุข', 'SC401', 'pornchanok.s@rbru.ac.th']
    ];

    foreach ($students as $s) {
        db_upsert_student($pdo, $s[0], $s[1], $s[2], $s[3]);
    }

    // Seed realistic sample submissions if empty
    $chk = $pdo->query("SELECT COUNT(*) AS c FROM `{$p}submissions`")->fetch();
    if ($chk && (int)$chk['c'] === 0) {
        $labs = [
            ['lab1_photoelectric', 'ปฏิบัติการที่ 1: ปรากฏการณ์โฟโตอิเล็กทริกและฟังก์ชันงาน', 92.5, 'การทดลองความสัมพันธ์ระหว่างศักย์หยุดยั้งและความถี่แสง'],
            ['lab2_electron_diffraction', 'ปฏิบัติการที่ 2: การเลี้ยวเบนของอิเล็กตรอนและความยาวคลื่นเดอบรอยล์', 88.0, 'การวัดวงแหวนการเลี้ยวเบนผ่านแผ่นเกรไฟต์'],
            ['lab3_hydrogen_spectra', 'ปฏิบัติการที่ 3: สเปกตรัมอะตอมไฮโดรเจนและค่าคงตัวริดเบิร์ก', 95.0, 'การวิเคราะห์อนุกรมบัลเมอร์ด้วยสเปกโตรมิเตอร์'],
            ['lab4_quantum_tunneling', 'ปฏิบัติการที่ 4: การทะลุผ่านกำแพงศักย์และกล้อง STM', 85.0, 'แบบจำลองกำแพงศักย์ 1 มิติ'],
            ['lab5_zeeman_effect', 'ปฏิบัติการที่ 5: ปรากฏการณ์ซีมานและการแยกสปิน', 90.0, 'การแยกเส้นสเปกตรัมในสนามแม่เหล็กภายนอก'],
            ['lab6_radioactivity', 'ปฏิบัติการที่ 6: การสลายตัวของกัมมันตรังสีและครึ่งชีวิต', 87.5, 'การนับอัตราการสลายและคำนวณครึ่งชีวิต Ba-137m']
        ];

        $stmt = $pdo->prepare("INSERT INTO `{$p}submissions` 
            (`student_id`, `assignment_type`, `module_id`, `title`, `auto_score`, `ai_score`, `ai_rubric_json`, `ai_feedback`, `status`, `submitted_at`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'graded', ?)");

        $now = date('Y-m-d H:i:s');
        foreach ($students as $idx => $s) {
            $lab = $labs[$idx % count($labs)];
            $score = $lab[2] - (float)($idx * 1.5);
            $rubric = json_encode([
                'pillars' => [
                    'simulation_data' => ['score' => 38, 'max' => 40, 'detail' => 'การบันทึกข้อมูลการทดลองและพารามิเตอร์ครบถ้วน'],
                    'formula_derivation' => ['score' => 33, 'max' => 35, 'detail' => 'สมการคณิตศาสตร์และหน่วยสอดคล้องกับทฤษฎี'],
                    'scientific_reasoning' => ['score' => round($score - 71, 1), 'max' => 25, 'detail' => 'การให้เหตุผลเชิงวิทยาศาสตร์และการวิเคราะห์ความคลาดเคลื่อน']
                ],
                'clo_mapped' => ['CLO1' => 88, 'CLO2' => 85, 'CLO3' => 90]
            ], JSON_UNESCAPED_UNICODE);

            $fb = "ผลการทดลองสอดคล้องกับแบบจำลองทฤษฎี การวิเคราะห์กราฟเชิงเส้นแสดงค่าคงตัวทางฟิสิกส์ได้อย่างแม่นยำ (ความคลาดเคลื่อน < 5%) ข้อเสนอแนะ: ควรเพิ่มการอภิปรายผลในส่วนของความไม่แน่นอนจากการวัดเชิงสถิติ";
            $stmt->execute([$s[0], 'worksheet', $lab[0], $lab[1], $score, $score, $rubric, $fb, $now]);
        }
    }
}
