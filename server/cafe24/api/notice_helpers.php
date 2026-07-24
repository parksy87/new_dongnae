<?php

function dn_notice_board(): string
{
    return dn_config()['board_notice'] ?? 'dn_notice';
}

function dn_notice_table(): string
{
    return dn_board_table(dn_notice_board());
}

function dn_map_notice_row(array $row): array
{
    return [
        'id' => (string) $row['wr_id'],
        'title' => (string) $row['wr_subject'],
        'content' => (string) $row['wr_content'],
        'isPinned' => (string) ($row['wr_1'] ?? '') === '1',
        'createdAt' => date('c', strtotime((string) $row['wr_datetime'])),
    ];
}

function dn_fetch_notice_post(int $wr_id): ?array
{
    $write_table = dn_notice_table();
    $row = sql_fetch("SELECT wr_id, wr_subject, wr_content, wr_1, wr_datetime FROM {$write_table} WHERE wr_id = '{$wr_id}' AND wr_is_comment = 0");
    if (!$row) {
        return null;
    }
    return dn_map_notice_row($row);
}

function dn_list_notice_posts(): array
{
    $write_table = dn_notice_table();
    $sql = "SELECT wr_id, wr_subject, wr_content, wr_1, wr_datetime
            FROM {$write_table}
            WHERE wr_is_comment = 0
            ORDER BY (wr_1 = '1') DESC, wr_id DESC
            LIMIT 100";
    $result = sql_query($sql);
    $posts = [];
    while ($row = sql_fetch_array($result)) {
        $posts[] = dn_map_notice_row($row);
    }
    return $posts;
}
