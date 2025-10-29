<?php
/**
 * datos.php
 * Funciones genéricas de acceso a la base de datos (CRUD).
 */

require_once 'config.php';

// -----------------------------------------------------------------------------
// Función de Consulta (SELECT)
// -----------------------------------------------------------------------------
function executeQuery($sql) {
    $conn = connectDB();
    $result = $conn->query($sql);

    if (!$result) {
        error_log("Error en consulta: " . $conn->error . " SQL: " . $sql);
        $conn->close();
        return ["success" => false, "message" => "Error al ejecutar la consulta."];
    }

    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }

    $result->free();
    $conn->close();
    return ["success" => true, "data" => $data];
}

// -----------------------------------------------------------------------------
// Función de Ejecución (INSERT, UPDATE, DELETE)
// -----------------------------------------------------------------------------
function executeDML($sql) {
    $conn = connectDB();
    $result = $conn->query($sql);

    if (!$result) {
        error_log("Error en DML: " . $conn->error . " SQL: " . $sql);
        $conn->close();
        return [
            "success" => false,
            "message" => "Error al realizar la operación: " . $conn->error,
            "error_detail" => $conn->error
        ];
    }

    $affectedRows = $conn->affected_rows;
    $insertId = $conn->insert_id;

    $conn->close();
    return [
        "success" => true,
        "affected_rows" => $affectedRows,
        "insert_id" => $insertId,
        "message" => "Operación completada con éxito."
    ];
}

// -----------------------------------------------------------------------------
// Función para Escapar Cadenas
// -----------------------------------------------------------------------------
function escapeString($string) {
    $conn = connectDB();
    $escaped = $conn->real_escape_string($string);
    $conn->close();
    return $escaped;
}

?>
