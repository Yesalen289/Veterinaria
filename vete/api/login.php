<?php
/**
 * login.php
 * Maneja la autenticación real de usuarios desde la base de datos MySQL.
 */

require_once 'config.php';

// -----------------------------------------------------------------------------
// Generación y Validación del Token (Simple tipo JWT simulado)
// -----------------------------------------------------------------------------
function generateToken($userId) {
    $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64_encode(json_encode(['user_id' => $userId, 'exp' => time() + (60 * 60)])); // 1 hora
    $signature = base64_encode(hash_hmac('sha256', "$header.$payload", AUTH_SECRET, true));
    return "$header.$payload.$signature";
}

function validateToken($token) {
    if (!$token) return false;

    @list($header, $payload, $signature) = explode('.', $token);
    if (!$header || !$payload || !$signature) return false;

    $expected = base64_encode(hash_hmac('sha256', "$header.$payload", AUTH_SECRET, true));
    if ($signature !== $expected) return false;

    $data = json_decode(base64_decode($payload), true);
    if (!isset($data['exp']) || $data['exp'] < time()) return false;

    return $data['user_id'];
}

// -----------------------------------------------------------------------------
// Lógica de Autenticación
// -----------------------------------------------------------------------------
function handleLogin($data) {
    $conn = connectDB();

    $username = $conn->real_escape_string($data['username']);
    $password = $conn->real_escape_string($data['password']);

    // Buscar usuario en la base de datos
    $sql = "SELECT id, usuario, password, nombre_completo, rol 
            FROM usuarios 
            WHERE usuario = '$username' AND password = '$password' 
            LIMIT 1";

    $result = $conn->query($sql);

    if ($result && $result->num_rows > 0) {
        $user = $result->fetch_assoc();

        $token = generateToken($user['id']);

        return [
            "success" => true,
            "message" => "Login exitoso",
            "data" => [
                "user_id" => $user['id'],
                "user_name" => $user['nombre_completo'],
                "role" => $user['rol'],
                "token" => $token
            ]
        ];
    } else {
        return [
            "success" => false,
            "message" => "Usuario o contraseña incorrectos."
        ];
    }
}
?>
