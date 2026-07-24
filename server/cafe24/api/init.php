<?php
/**
 * 그누보드 초기화 — 반드시 전역 스코프에서 include
 */
$bbs_dir = dirname(__DIR__);
if (!is_file($bbs_dir . '/_common.php')) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => false, 'error' => 'Gnuboard bootstrap failed']);
    exit;
}

chdir($bbs_dir);
include_once './_common.php';

require_once __DIR__ . '/lib.php';

dn_cors();
