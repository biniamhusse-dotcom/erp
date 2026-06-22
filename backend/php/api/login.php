<?php
/**
 * MISESO ERP - API GATEWAY: AUTHENTICATION
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-User-Email');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed."]);
    exit;
}

// Extract JSON Input
$inputData = json_decode(file_get_contents('php://input'), true);

$email = isset($inputData['email']) ? trim($inputData['email']) : '';
$password = isset($inputData['password']) ? trim($inputData['password']) : '';

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Missing credentials."]);
    exit;
}

try {
    $db = Database::getConnection();
    
    // Prepare secure parameterized statement
    $stmt = $db->prepare("SELECT id, name, email, password_hash, role, disabled FROM users WHERE email = :email LIMIT 1");
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        if ($user['disabled']) {
            http_response_code(403);
            echo json_encode(["status" => "error", "message" => "Account deactivated. Contact system administrator."]);
            exit;
        }

        // Return user profile safely (do not leak password_hash)
        echo json_encode([
            "status" => "success",
            "session" => [
                "id" => $user['id'],
                "name" => $user['name'],
                "email" => $user['email'],
                "role" => $user['role']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["status" => "error", "message" => "Invalid email or password."]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Server transaction error occurred."]);
}