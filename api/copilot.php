<?php
/**
 * Modern Physics 2027 - PhARxAI Quantum Socratic Copilot (Local Ollama LLM Proxy)
 * Course 4012920: Modern Physics, Rambhai Barni Rajabhat University (RBRU)
 *
 * Endpoints:
 *   GET  ?action=models  -> List locally installed Ollama chat models
 *   POST (JSON body)     -> Proxy chat to local Ollama (/api/chat) with Socratic Physics prompt
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

define('OLLAMA_BASE_URL', getenv('OLLAMA_HOST') ?: 'http://127.0.0.1:11434');
$OLLAMA_PREFERRED_MODELS = ['gemma4:latest', 'llama3.2:latest', 'deepseek-r1:latest', 'qwen3.6:latest', 'llama3:latest'];

function out_json($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function ollama_request($endpoint, $payload = null, $timeout = 45) {
    if (!function_exists('curl_init')) {
        return ['ok' => false, 'error' => 'PHP cURL extension not enabled on server', 'http_code' => 0];
    }
    $url = rtrim(OLLAMA_BASE_URL, '/') . $endpoint;
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 2);
    curl_setopt($ch, CURLOPT_TIMEOUT, $timeout);
    if ($payload !== null) {
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload, JSON_UNESCAPED_UNICODE));
    }
    $body = curl_exec($ch);
    $err  = curl_error($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($err || $body === false) {
        return ['ok' => false, 'error' => $err ?: 'Unable to connect to Ollama', 'http_code' => $code];
    }
    $decoded = json_decode($body, true);
    return ['ok' => ($code >= 200 && $code < 300), 'data' => $decoded, 'http_code' => $code, 'raw' => $body];
}

function fetch_available_models() {
    global $OLLAMA_PREFERRED_MODELS;
    $res = ollama_request('/api/tags', null, 3);
    if (!$res['ok'] || !isset($res['data']['models'])) {
        return ['online' => false, 'models' => [], 'default_model' => null, 'error' => isset($res['error']) ? $res['error'] : 'Ollama offline'];
    }
    $models = [];
    foreach ($res['data']['models'] as $m) {
        $name = isset($m['name']) ? $m['name'] : '';
        if (!$name) continue;
        // Skip pure embedding models
        if (stripos($name, 'embed') !== false) continue;
        $sizeGb = isset($m['size']) ? round($m['size'] / 1e9, 1) : 0;
        $models[] = ['name' => $name, 'size_gb' => $sizeGb];
    }

    $names = array_column($models, 'name');
    $default = isset($names[0]) ? $names[0] : null;
    foreach ($OLLAMA_PREFERRED_MODELS as $pref) {
        if (in_array($pref, $names, true)) {
            $default = $pref;
            break;
        }
    }

    return ['online' => true, 'models' => $models, 'default_model' => $default];
}

$action = isset($_GET['action']) ? trim($_GET['action']) : '';

// 1. GET ?action=models
if ($_SERVER['REQUEST_METHOD'] === 'GET' || $action === 'models') {
    $info = fetch_available_models();
    out_json([
        'success'       => true,
        'online'        => $info['online'],
        'ollama_url'    => OLLAMA_BASE_URL,
        'default_model' => $info['default_model'],
        'models'        => $info['models'],
        'error'         => isset($info['error']) ? $info['error'] : null
    ]);
}

// 2. POST chat completion
$raw = file_get_contents('php://input');
$input = json_decode($raw, true);
if (!is_array($input)) {
    out_json(['success' => false, 'error' => 'Invalid JSON payload'], 400);
}

$message = trim(isset($input['message']) ? $input['message'] : '');
if ($message === '') {
    out_json(['success' => false, 'error' => 'กรุณาระบุข้อความคำถาม'], 400);
}

$model = trim(isset($input['model']) ? $input['model'] : '');
if ($model === '') {
    $info = fetch_available_models();
    if (!$info['online'] || !$info['default_model']) {
        out_json(['success' => false, 'online' => false, 'error' => 'Ollama ยังไม่ได้เปิดทำงานบนเครื่อง (http://127.0.0.1:11434)'], 503);
    }
    $model = $info['default_model'];
}

$context = (isset($input['context']) && is_array($input['context'])) ? $input['context'] : [];
$pageTitle = isset($context['pageTitle']) ? $context['pageTitle'] : 'Modern Physics 2027';
$labPath   = isset($context['path']) ? $context['path'] : '/';
$labParams = isset($context['parameters']) ? json_encode($context['parameters'], JSON_UNESCAPED_UNICODE) : '';

$systemPrompt = "คุณคือ PhARxAI Quantum Copilot ติวเตอร์ฟิสิกส์ยุคใหม่ (รายวิชา 4012920 ฟิสิกส์ยุคใหม่ มหาวิทยาลัยราชภัฏรำไพพรรณี พัฒนาโดย ผศ.ดร.ชีวะ ทัศนา)\n"
    . "แนวทางการสอน:\n"
    . "1. ตอบเป็นภาษาไทยที่กระชับ ชัดเจน และเป็นมิตร ใช้วิธี Socratic Inquiry (อธิบายหลักการพร้อมสมการสั้นๆ แล้วทิ้งท้ายด้วยคำถามชวนคิด 1 ข้อเพื่อกระตุ้นให้ผู้เรียนวิเคราะห์ต่อ)\n"
    . "2. ใช้ค่าคงตัวฟิสิกส์มาตรฐาน CODATA 2026 (c = 2.99792458×10⁸ m/s, h = 6.62607015×10⁻³⁴ J·s, hc ≈ 1239.84 eV·nm, e = 1.602176634×10⁻¹⁹ C, R_H = 1.09678×10⁷ m⁻¹)\n"
    . "3. เขียนสมการคณิตศาสตร์ด้วย LaTeX สำหรับ MathJax โดยใช้ \$...\$ สำหรับสมการในบรรทัด และ \$\$...\$\$ สำหรับสมการแยกบรรทัด\n"
    . "4. บริบทหน้าเว็บที่นักศึกษากำลังเปิดอยู่ตอนนี้: หน้า \"{$pageTitle}\" (path: {$labPath})"
    . ($labParams ? " พารามิเตอร์ในห้องทดลอง: {$labParams}" : "");

$messages = [['role' => 'system', 'content' => $systemPrompt]];

// Include up to 6 recent turns of conversation history
if (isset($input['history']) && is_array($input['history'])) {
    $recent = array_slice($input['history'], -6);
    foreach ($recent as $h) {
        $role = (isset($h['role']) && $h['role'] === 'assistant') ? 'assistant' : 'user';
        $content = trim(isset($h['content']) ? $h['content'] : '');
        if ($content !== '') {
            $messages[] = ['role' => $role, 'content' => $content];
        }
    }
}

$messages[] = ['role' => 'user', 'content' => $message];

$res = ollama_request('/api/chat', [
    'model'    => $model,
    'messages' => $messages,
    'stream'   => false,
    'options'  => [
        'temperature' => 0.4,
        'num_predict' => 700
    ]
], 60);

if (!$res['ok']) {
    $errMsg = isset($res['error']) ? $res['error'] : (isset($res['data']['error']) ? $res['data']['error'] : 'Ollama request failed');
    out_json([
        'success' => false,
        'online'  => false,
        'error'   => $errMsg
    ], 502);
}

$reply = isset($res['data']['message']['content']) ? $res['data']['message']['content'] : '';
// Strip <think>...</think> reasoning tags if a reasoning model (e.g. deepseek-r1) emits them
$reply = trim(preg_replace('/<think>[\s\S]*?<\/think>/i', '', $reply));

out_json([
    'success' => true,
    'online'  => true,
    'engine'  => 'ollama',
    'model'   => $model,
    'reply'   => $reply
]);
