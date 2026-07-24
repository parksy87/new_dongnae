<?php
/**
 * 카페24 API 설정 (서버용)
 */
return [
    'admin_level' => 10,
    'token_secret' => 'dn_psyr7805_token_secret_v1',
    'token_ttl' => 60 * 60 * 24 * 7,
    'board_verify' => 'dn_verify',
    'board_notice' => 'dn_notice',
    'board_inquiry' => 'dn_inquiry',
    'cors_origins' => [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
    ],
];
