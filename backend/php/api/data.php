<?php
/**
 * MISESO ERP - GENERIC DATA API
 * Handles GET/POST/PUT/DELETE for any whitelisted table.
 *
 *   GET    data.php?resource=projects
 *   GET    data.php?resource=invoices&status=Overdue     (auto-WHERE on any column)
 *   POST   data.php?resource=invoices   body: {...}     (insert)
 *   PUT    data.php?resource=invoices&id=INV-2603 body:{...}   (update)
 *   DELETE data.php?resource=invoices&id=INV-2603       (delete)
 *
 * Tables and their editable columns are whitelisted below to prevent SQL injection.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Email');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

require_once __DIR__ . '/../config/db.php';

/* ============================================================
   RESOURCE WHITELIST
   Maps each resource to: table name, primary key, editable columns,
   and column renames so the JS frontend gets the field names it expects.
   ============================================================ */
$RESOURCES = [
    'projects' => [
        'table' => 'projects', 'pk' => 'id',
        'columns' => ['id','name','client','manager','site','start_date','deadline_date',
                      'progress','budget','spent','status','priority','type'],
        'json'    => [],
    ],
    'boq' => [
        'table' => 'boq_items', 'pk' => 'id',
        // NOTE: `total` is a MySQL GENERATED STORED column (AS qty*rate) and
        // must not be supplied by clients — it is computed by the DB.
        'columns' => ['id','project_id','code','description','unit','qty','rate','status'],
        'json'    => [],
    ],
    'site_reports' => [
        'table' => 'site_reports', 'pk' => 'id',
        'columns' => ['id','project_id','date','type','supervisor','weather','workers','progress','notes'],
        'json'    => [],
    ],
    'employees' => [
        'table' => 'employees', 'pk' => 'id',
        'columns' => ['id','name','role','dept','phone','email','join_date','salary','status'],
        'json'    => [],
    ],
    'invoices' => [
        'table' => 'invoices', 'pk' => 'id',
        'columns' => ['id','project_id','client','amount','date','due_date','status','method'],
        'json'    => [],
    ],
    'expenses' => [
        'table' => 'expenses', 'pk' => 'id',
        'columns' => ['id','project_id','category','description','amount','date','status'],
        'json'    => [],
    ],
    'attendance' => [
        'table' => 'attendance', 'pk' => 'id',
        'columns' => ['id','emp_id','name','dept','date','time_in','time_out','status'],
        'json'    => [],
    ],
    'leave' => [
        'table' => 'leave_requests', 'pk' => 'id',
        'columns' => ['id','emp_name','type','date_from','date_to','days','reason','status'],
        'json'    => [],
    ],
    'purchase_requests' => [
        'table' => 'purchase_requests', 'pk' => 'id',
        'columns' => ['id','project_id','item','supplier','qty','unit','rate','amount','status','requester','date'],
        'json'    => [],
    ],
    'tenders' => [
        'table' => 'tenders', 'pk' => 'id',
        'columns' => ['id','title','client','issue_date','deadline_date','value','status'],
        'json'    => [],
    ],
    'documents' => [
        'table' => 'documents', 'pk' => 'id',
        'columns' => ['id','name','project_id','category','size','uploaded_by','date'],
        'json'    => [],
    ],
    'notifications' => [
        'table' => 'notifications', 'pk' => 'id',
        'columns' => ['id','type','text','time','is_read'],
        'json'    => [],
    ],
    'leads' => [
        'table' => 'leads', 'pk' => 'id',
        'columns' => ['id','name','contact','phone','email','source','stage','value','owner','date'],
        'json'    => [],
    ],
];

$resource = $_GET['resource'] ?? '';
if (!isset($RESOURCES[$resource])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => "Unknown resource: $resource"]);
    exit;
}
$cfg  = $RESOURCES[$resource];
$tbl  = $cfg['table'];
$pk   = $cfg['pk'];
$cols = $cfg['columns'];
$method = $_SERVER['REQUEST_METHOD'];

try {
    $db = Database::getConnection();

    /* ============================================================
       GET  — list rows, optional ?col=val filters
       ============================================================ */
    if ($method === 'GET') {
        $where  = [];
        $params = [];
        foreach ($_GET as $k => $v) {
            if ($k === 'resource') continue;
            if (in_array($k, $cols, true)) {
                $where[]  = "`$k` = :$k";
                $params[":$k"] = $v;
            }
        }
        $sql = "SELECT * FROM `$tbl`" . (empty($where) ? '' : ' WHERE ' . implode(' AND ', $where)) . " ORDER BY 1 DESC LIMIT 1000";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();
        echo json_encode(['status' => 'success', 'data' => $rows]);
        exit;
    }

    /* ============================================================
       POST — insert a row
       ============================================================ */
    if ($method === 'POST') {
        $body = json_decode(file_get_contents('php://input'), true) ?: [];
        $assign = [];
        $params = [];
        foreach ($cols as $c) {
            if (array_key_exists($c, $body)) {
                // Allow camelCase → snake_case for a few common fields
                $val = $body[$c];
                $assign[] = "`$c` = :$c";
                $params[":$c"] = $val;
            }
        }
        if (empty($assign)) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'No valid columns supplied.']);
            exit;
        }
        $sql = "INSERT INTO `$tbl` SET " . implode(', ', $assign);
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $newId = $body[$pk] ?? $db->lastInsertId();
        echo json_encode(['status' => 'success', 'message' => 'Created.', 'id' => $newId]);
        exit;
    }

    /* ============================================================
       PUT — update by ?id=
       ============================================================ */
    if ($method === 'PUT') {
        $id = $_GET['id'] ?? '';
        if ($id === '') { http_response_code(400); echo json_encode(['status' => 'error', 'message' => 'Missing id.']); exit; }
        $body = json_decode(file_get_contents('php://input'), true) ?: [];
        $assign = [];
        $params = [":id" => $id];
        foreach ($cols as $c) {
            if ($c === $pk) continue;
            if (array_key_exists($c, $body)) {
                $assign[] = "`$c` = :$c";
                $params[":$c"] = $body[$c];
            }
        }
        if (empty($assign)) { http_response_code(400); echo json_encode(['status' => 'error', 'message' => 'Nothing to update.']); exit; }
        $sql = "UPDATE `$tbl` SET " . implode(', ', $assign) . " WHERE `$pk` = :id";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        echo json_encode(['status' => 'success', 'message' => 'Updated.', 'rows' => $stmt->rowCount()]);
        exit;
    }

    /* ============================================================
       DELETE — by ?id=
       ============================================================ */
    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? '';
        if ($id === '') { http_response_code(400); echo json_encode(['status' => 'error', 'message' => 'Missing id.']); exit; }
        $stmt = $db->prepare("DELETE FROM `$tbl` WHERE `$pk` = :id");
        $stmt->execute([':id' => $id]);
        echo json_encode(['status' => 'success', 'message' => 'Deleted.', 'rows' => $stmt->rowCount()]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed.']);

} catch (Exception $e) {
    http_response_code(500);
    $code = $e->getCode();
    $msg  = $e->getMessage();
    // Surface the underlying SQLSTATE for easier debugging from the browser console.
    echo json_encode([
        'status'  => 'error',
        'code'    => $code,
        'message' => $msg,
        'hint'    => $code === '23000' ? 'Duplicate or constraint violation (check required fields / unique keys).' : null,
    ]);
}
