<?php

require_once __DIR__ . '/init.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    dn_json_error('GET only', 405);
}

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

dn_json([
    'ok' => true,
    'user' => dn_map_member($mb),
]);
