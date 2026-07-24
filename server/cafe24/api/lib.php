<?php

function dn_config(): array
{
    static $config = null;
    if ($config === null) {
        $config = require __DIR__ . '/config.php';
    }
    return $config;
}

function dn_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = dn_config()['cors_origins'];
    $allow = $origin && in_array($origin, $allowed, true);

    if (!$allow && $origin !== '') {
        if (preg_match('#^https://[\w.-]+\.vercel\.app$#', $origin)) {
            $allow = true;
        }
        $extra = dn_config()['cors_origin_patterns'] ?? [];
        foreach ($extra as $pattern) {
            if (@preg_match($pattern, $origin)) {
                $allow = true;
                break;
            }
        }
    }

    if ($allow) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }

    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-DN-Token');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function dn_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function dn_json_error(string $message, int $status = 400): void
{
    dn_json(['ok' => false, 'error' => $message], $status);
}

function dn_read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }

    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function dn_create_token(string $mb_id): string
{
    $config = dn_config();
    $exp = time() + (int) $config['token_ttl'];
    $payload = $mb_id . '|' . $exp;
    $sig = hash_hmac('sha256', $payload, $config['token_secret']);

    return rtrim(strtr(base64_encode($payload . '|' . $sig), '+/', '-_'), '=');
}

function dn_verify_token(string $token): ?string
{
    $config = dn_config();
    $decoded = base64_decode(strtr($token, '-_', '+/'), true);
    if (!$decoded) {
        return null;
    }

    $parts = explode('|', $decoded);
    if (count($parts) !== 3) {
        return null;
    }

    [$mb_id, $exp, $sig] = $parts;
    if ((int) $exp < time()) {
        return null;
    }

    $payload = $mb_id . '|' . $exp;
    $expected = hash_hmac('sha256', $payload, $config['token_secret']);
    if (!hash_equals($expected, $sig)) {
        return null;
    }

    return $mb_id;
}

function dn_get_bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';

    if ($header === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        if (is_array($headers)) {
            $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
        }
    }

    if ($header === '' && !empty($_SERVER['HTTP_X_DN_TOKEN'])) {
        return trim((string) $_SERVER['HTTP_X_DN_TOKEN']);
    }

    if (preg_match('/Bearer\s+(\S+)/i', $header, $matches)) {
        return $matches[1];
    }
    return null;
}

function dn_map_member(array $mb): array
{
    $admin_level = (int) dn_config()['admin_level'];
    $is_admin = (int) ($mb['mb_level'] ?? 0) >= $admin_level;

    return [
        'uid' => $mb['mb_id'],
        'email' => $mb['mb_email'] ?: ($mb['mb_id'] . '@dongne.local'),
        'nickname' => $mb['mb_nick'] ?: ($mb['mb_name'] ?: $mb['mb_id']),
        'profileImage' => !empty($mb['mb_7']) ? (string) $mb['mb_7'] : '',
        'level' => max(1, (int) ($mb['mb_1'] ?: 1)),
        'streak' => max(0, (int) ($mb['mb_2'] ?: 0)),
        'totalDistance' => max(0, (int) ($mb['mb_3'] ?: 0)),
        'totalDuration' => max(0, (int) ($mb['mb_4'] ?: 0)),
        'totalWorkoutCount' => max(0, (int) ($mb['mb_5'] ?: 0)),
        'weeklyAttendanceGoal' => max(1, (int) ($mb['mb_6'] ?: 5)),
        'createdAt' => !empty($mb['mb_datetime'])
            ? date('c', strtotime($mb['mb_datetime']))
            : date('c'),
        'isAdmin' => $is_admin,
    ];
}

function dn_require_auth(): array
{
    $token = dn_get_bearer_token();
    if (!$token) {
        dn_json_error('인증이 필요합니다.', 401);
    }

    $mb_id = dn_verify_token($token);
    if (!$mb_id) {
        dn_json_error('로그인이 만료되었습니다.', 401);
    }

    $mb = get_member($mb_id);
    if (empty($mb['mb_id'])) {
        dn_json_error('회원 정보를 찾을 수 없습니다.', 404);
    }

    return $mb;
}

function dn_is_admin(array $mb): bool
{
    return (int) ($mb['mb_level'] ?? 0) >= (int) dn_config()['admin_level'];
}

function dn_board_table(string $bo_table): string
{
    global $g5;
    return $g5['write_prefix'] . $bo_table;
}

function dn_verify_password(array $mb, string $password): bool
{
    if (function_exists('login_check')) {
        return login_check($mb, $password);
    }

    if (function_exists('check_password') && check_password($password, $mb['mb_password'])) {
        return true;
    }

    if (function_exists('sql_password') && sql_password($password) === $mb['mb_password']) {
        return true;
    }

    return md5($password) === $mb['mb_password'];
}
