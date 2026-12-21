<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$cardPath = __DIR__ . '/.well-known/mcp/server-card.json';
$homepageMdPath = __DIR__ . '/homepage.md';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Allow: GET, POST, OPTIONS');
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (is_readable($cardPath)) {
        readfile($cardPath);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Server card unavailable']);
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST, OPTIONS');
    http_response_code(405);
    echo json_encode([
        'jsonrpc' => '2.0',
        'id' => null,
        'error' => ['code' => -32600, 'message' => 'Method not allowed; use POST for MCP JSON-RPC requests.'],
    ]);
    exit;
}

$raw = file_get_contents('php://input');
$payload = json_decode($raw ?: '', true);

if (!is_array($payload) || ($payload['jsonrpc'] ?? null) !== '2.0' || !isset($payload['method']) || !is_string($payload['method'])) {
    http_response_code(400);
    echo json_encode([
        'jsonrpc' => '2.0',
        'id' => is_array($payload) ? ($payload['id'] ?? null) : null,
        'error' => ['code' => -32600, 'message' => 'Invalid JSON-RPC 2.0 request.'],
    ]);
    exit;
}

$id = $payload['id'] ?? null;
$method = $payload['method'];
$params = is_array($payload['params'] ?? null) ? $payload['params'] : [];

if (str_starts_with($method, 'notifications/')) {
    http_response_code(202);
    exit;
}

$sendResult = static function (array|object $result) use ($id): void {
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
};

$sendError = static function (int $code, string $message, int $httpStatus = 200) use ($id): void {
    http_response_code($httpStatus);
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message]], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
};

switch ($method) {
    case 'initialize':
        $sendResult([
            'protocolVersion' => '2025-06-18',
            'capabilities' => ['resources' => (object)[]],
            'serverInfo' => [
                'name' => 'ape-global-public-information',
                'title' => 'Ape Global',
                'version' => '1.0.0',
            ],
        ]);
        break;

    case 'ping':
        $sendResult((object)[]);
        break;

    case 'resources/list':
        $sendResult([
            'resources' => [
                [
                    'uri' => 'https://www.apeglobal.io/',
                    'name' => 'ape-global-homepage',
                    'title' => 'Ape Global public website',
                    'description' => 'Public platform, services, gateways, company background, and contact details in Markdown.',
                    'mimeType' => 'text/markdown',
                ],
                [
                    'uri' => 'mcp://server-card.json',
                    'name' => 'server-card',
                    'title' => 'Ape Global MCP server card',
                    'mimeType' => 'application/json',
                ],
            ],
        ]);
        break;

    case 'resources/read':
        $uri = (string)($params['uri'] ?? '');
        if ($uri === 'https://www.apeglobal.io/' || $uri === 'https://apeglobal.io/') {
            $text = is_readable($homepageMdPath) ? (string)file_get_contents($homepageMdPath) : '';
            $sendResult([
                'contents' => [[
                    'uri' => 'https://www.apeglobal.io/',
                    'mimeType' => 'text/markdown',
                    'text' => $text,
                ]],
            ]);
        }
        if ($uri === 'mcp://server-card.json') {
            $text = is_readable($cardPath) ? (string)file_get_contents($cardPath) : '{}';
            $sendResult([
                'contents' => [[
                    'uri' => 'mcp://server-card.json',
                    'mimeType' => 'application/json',
                    'text' => $text,
                ]],
            ]);
        }
        $sendError(-32602, 'Unknown resource URI.');
        break;

    default:
        $sendError(-32601, 'Method not found.');
}
