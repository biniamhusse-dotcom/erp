<?php
/**
 * MISESO ERP - API GATEWAY: SITE OPERATIONS RESOURCE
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
        // Fetch reports and join with project names for the UI list
        $query = "SELECT r.id, r.project_id, p.name AS project_name, r.date, r.type, r.supervisor, r.weather, r.workers, r.progress, r.notes 
                  FROM site_reports r 
                  LEFT JOIN projects p ON r.project_id = p.id 
                  ORDER BY r.date DESC, r.created_at DESC";
                  
        $stmt = $db->prepare($query);
        $stmt->execute();
        $reports = $stmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "data" => $reports
        ]);
        exit;
    } 

    if ($method === 'POST') {
        $inputData = json_decode(file_get_contents('php://input'), true);

        // Validate required relationship fields
        if (empty($inputData['project_id']) || empty($inputData['type']) || empty($inputData['supervisor'])) {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Missing required report field parameters."]);
            exit;
        }

        $query = "INSERT INTO site_reports (project_id, date, type, supervisor, weather, workers, progress, notes) 
                  VALUES (:project_id, :date, :type, :supervisor, :weather, :workers, :progress, :notes)";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':project_id' => trim($inputData['project_id']),
            ':date'       => isset($inputData['date']) ? $inputData['date'] : date('Y-m-d'),
            ':type'       => trim($inputData['type']),
            ':supervisor' => trim($inputData['supervisor']),
            ':weather'    => isset($inputData['weather']) ? trim($inputData['weather']) : 'Sunny',
            ':workers'    => isset($inputData['workers']) ? intval($inputData['workers']) : 0,
            ':progress'   => isset($inputData['progress']) ? intval($inputData['progress']) : 0,
            ':notes'      => isset($inputData['notes']) ? trim($inputData['notes']) : ''
        ]);

        echo json_encode([
            "status" => "success",
            "message" => "Site report successfully recorded."
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "HTTP Method not supported."]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Database transaction failure: " . $e->getMessage()
    ]);
}