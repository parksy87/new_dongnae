<?php

require_once __DIR__ . '/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    dn_json_error('POST only', 405);
}

$body = dn_read_json_body();
$mb_id = trim((string) ($body['mb_id'] ?? $body['id'] ?? ''));
$password = (string) ($body['password'] ?? '');

if ($mb_id === '' || $password === '') {
    dn_json_error('아이디와 비밀번호를 입력하세요.', 400);
}

$mb = get_member($mb_id);
if (empty($mb['mb_id'])) {
    dn_json_error('아이디 또는 비밀번호가 올바르지 않습니다.', 401);
}

if ((int) ($mb['mb_intercept_date'] ?? 0) > 0 && (int) $mb['mb_intercept_date'] <= (int) date('Ymd')) {
    dn_json_error('접근이 차단된 계정입니다.', 403);
}

if ((int) ($mb['mb_leave_date'] ?? 0) > 0 && (int) $mb['mb_leave_date'] <= (int) date('Ymd')) {
    dn_json_error('탈퇴한 계정입니다.', 403);
}

if (!dn_verify_password($mb, $password)) {
    dn_json_error('아이디 또는 비밀번호가 올바르지 않습니다.', 401);
}

$user = dn_map_member($mb);
$token = dn_create_token($mb['mb_id']);

dn_json([
    'ok' => true,
    'user' => $user,
    'token' => $token,
]);
