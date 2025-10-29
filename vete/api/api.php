<?php
/**
 * api.php
 * Punto de entrada unificado para todas las peticiones del frontend.
 * Maneja el enrutamiento y la validación de seguridad (token).
 */

// Permite acceso desde cualquier origen (CORS) - Útil para desarrollo
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, PUT, DELETE"); // Añadido OPTIONS y DELETE/PUT para métodos de negocio
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// --- INCLUSIÓN DE DEPENDENCIAS CLAVE ---
// NOTA: Se eliminan las inclusiones directas de config.php y datos.php
// porque ya están incluidas por login.php y modelos.php
// --------------------------------------

require_once 'login.php';
require_once 'modelos.php'; // Este archivo incluye indirectamente a datos.php, que incluye a config.php

// Manejar pre-flight (OPTIONS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Captura los datos enviados por el frontend (JSON)
$input = file_get_contents("php://input");
$data = json_decode($input, true);

// -----------------------------------------------------------------------------
// Seguridad y Enrutamiento
// -----------------------------------------------------------------------------

$action = $data['action'] ?? null;
$authToken = $data['auth_token'] ?? null;


// -----------------------------------------------------------------------------
// 1. Acciones de NO-AUTENTICACIÓN (LOGIN)
// -----------------------------------------------------------------------------

if ($action === 'login') {
    $response = handleLogin($data);
    
} 
// -----------------------------------------------------------------------------
// 2. Acciones que REQUIEREN AUTENTICACIÓN
// -----------------------------------------------------------------------------
else {
    // Intentar obtener el token de la cabecera 'Authorization' o del cuerpo de los datos
    $authToken = $_SERVER['HTTP_AUTHORIZATION'] ?? $authToken;
    $token = $authToken ? str_replace('Bearer ', '', $authToken) : $authToken;
    
    $userId = validateToken($token);
    
    if (!$userId) {
        // Respuesta de error de autenticación si el token es inválido o expiró
        http_response_code(401); // No autorizado
        $response = ["success" => false, "message" => "No autorizado. Token inválido o no proporcionado."];
    } else {
        // El token es válido, ejecutar la acción de negocio
        switch ($action) {
            // Clientes
            case 'getClients': $response = getClients(); break;
            case 'saveClient': $response = saveClient($data); break;
            case 'deleteClient': $response = deleteClient($data['id']); break;

            // Mascotas
            case 'getPets': $response = getPets(); break;
            case 'savePet': $response = savePet($data); break;
            case 'deletePet': $response = deletePet($data['id']); break;
            case 'changePetOwner': $response = changePetOwner($data); break;
            
            default:
                // Manejar cualquier acción no reconocida que requiera autenticación
                $response = ["success" => false, "message" => "Acción de negocio no reconocida."];
                break;
        }
    }
}

// -----------------------------------------------------------------------------
// Respuesta Final
// -----------------------------------------------------------------------------
echo json_encode($response);
exit();
?>
