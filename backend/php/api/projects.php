<?php
/**
 * MISESO ERP - API GATEWAY: PROJECTS RESOURCE
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Email');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once '../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    $db = Database::getConnection();

    if ($method === 'GET') {
        // Retrieve and compile all project records
        $stmt = $db->prepare("SELECT id, name, client, manager, site, start_date, deadline_date, budget, spent, progress, status, priority FROM projects ORDER BY created_at DESC");
        $stmt->execute();
        $projects = $stmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "data" => $projects
        ]);
        exit;
    } 
    
    if ($method === 'POST') {
        $inputData = json_decode(file_get_contents('php://input'), true);

        // Required field validation
        if (empty($inputData['id']) || empty($inputData['name']) || empty($inputData['client'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Missing required project fields."]);
            exit;
        }

        // Bind parameters securely to protect database layer
        $query = "INSERT INTO projects (id, name, client, manager, site, start_date, deadline_date, budget, spent, progress, status, priority) 
                  VALUES (:id, :name, :client, :manager, :site, :start_date, :deadline_date, :budget, :spent, :progress, :status, :priority)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':id'            => trim($inputData['id']),
            ':name'          => trim($inputData['name']),
            ':client'        => trim($inputData['client']),
            ':manager'       => isset($inputData['manager']) ? trim($inputData['manager']) : 'Unassigned',
            ':site'          => isset($inputData['site']) ? trim($inputData['site']) : 'Unassigned',
            ':start_date'    => isset($inputData['start_date']) ? $inputData['start_date'] : date('Y-m-d'),
            ':deadline_date' => isset($inputData['deadline_date']) ? $inputData['deadline_date'] : date('Y-m-d'),
            ':budget'        => isset($inputData['budget']) ? floatval($inputData['budget']) : 0.00,
            ':spent'         => isset($inputData['spent']) ? floatval($inputData['spent']) : 0.00,
            ':progress'      => isset($inputData['progress']) ? intval($inputData['progress']) : 0,
            ':status'        => isset($inputData['status']) ? trim($inputData['status']) : 'Planning',
            ':priority'      => isset($inputData['priority']) ? trim($inputData['priority']) : 'Medium'
        ]);

        echo json_encode([
            "status" => "success",
            "message" => "Project successfully recorded."
        ]);
        exit;
    }

    // Fallback for unsupported HTTP methods
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "HTTP Method not supported."]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Database transaction failure: " . $e->getMessage()
    ]);
}