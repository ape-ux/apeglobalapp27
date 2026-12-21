<?php
declare(strict_types=1);

$accept = strtolower((string)($_SERVER['HTTP_ACCEPT'] ?? ''));
$wantsMarkdown = str_contains($accept, 'text/markdown')
    && (!str_contains($accept, 'text/html') || strpos($accept, 'text/markdown') < strpos($accept, 'text/html'));

header('Vary: Accept');
header('Link: <https://www.apeglobal.io/>; rel="canonical", <https://www.apeglobal.io/homepage.md>; rel="alternate"; type="text/markdown", <https://www.apeglobal.io/.well-known/mcp/server-card.json>; rel="describedby"; type="application/json"');

if ($wantsMarkdown && is_readable(__DIR__ . '/homepage.md')) {
    header('Content-Type: text/markdown; charset=utf-8');
    header('Cache-Control: public, max-age=300');
    readfile(__DIR__ . '/homepage.md');
    exit;
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=0');
readfile(__DIR__ . '/index.html');
