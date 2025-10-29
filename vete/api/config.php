<?php
/**
 * config.php
 * Definición de constantes para la conexión a la base de datos.
 *
 * NOTA: La base de datos se ha nombrado 'vt' según tu solicitud.
 */

// Credenciales de la Base de Datos
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'vt'); // Nombre de la base de datos: vt

// Constantes de Seguridad
// Se usa una clave estática simple para fines de demostración.
// En producción, debe ser una cadena aleatoria compleja y almacenada de forma segura.
define('AUTH_SECRET', 'TuClaveSuperSecretaDeVeterinaria');

// -----------------------------------------------------------------------------
// Función para Conectar a la BD
// -----------------------------------------------------------------------------
function connectDB() {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

    if ($conn->connect_error) {
        // En un entorno de producción, nunca se debe exponer el error del servidor.
        error_log("Connection failed: " . $conn->connect_error);
        die(json_encode([
            "success" => false,
            "message" => "Error de conexión con la base de datos."
        ]));
    }
    // Configurar la codificación a UTF8 para evitar problemas de caracteres
    $conn->set_charset("utf8");
    return $conn;
}

?>
