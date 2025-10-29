<?php
/**
 * modelos.php
 * Contiene la lógica de negocio para la gestión de Clientes y Mascotas.
 */

require_once 'datos.php';

// -----------------------------------------------------------------------------
// 1. Clientes CRUD
// -----------------------------------------------------------------------------

function getClients() {
    $sql = "SELECT id, nombre, email, direccion, telefono FROM clientes WHERE activo = 1 ORDER BY nombre ASC";
    return executeQuery($sql);
}

/**
 * Función unificada para insertar (ADD) o actualizar (UPDATE) un cliente.
 * El router llama a esta función como 'saveClient'.
 */
function saveClient($data) {
    if (isset($data['id']) && (int)$data['id'] > 0) {
        // Es una MODIFICACIÓN (UPDATE)
        $id = (int)$data['id'];
        $nombre = escapeString($data['nombre']);
        $email = escapeString($data['email']);
        $direccion = escapeString($data['direccion']);
        $telefono = escapeString($data['telefono']);

        $sql = "UPDATE clientes SET nombre='$nombre', email='$email', direccion='$direccion', telefono='$telefono' WHERE id = $id";
        return executeDML($sql);
    } else {
        // Es un ALTA (INSERT)
        $nombre = escapeString($data['nombre']);
        $email = escapeString($data['email']);
        $direccion = escapeString($data['direccion']);
        $telefono = escapeString($data['telefono']);

        $sql = "INSERT INTO clientes (nombre, email, direccion, telefono, activo) VALUES ('$nombre', '$email', '$direccion', '$telefono', 1)";
        return executeDML($sql);
    }
}

function deleteClient($id) { // Recibe solo el ID, no el array $data
    $id = (int)$id; 
    // Baja Lógica: Cambia 'activo' a 0, no se elimina de la BD
    $sql = "UPDATE clientes SET activo = 0 WHERE id = $id";
    return executeDML($sql);
}

// -----------------------------------------------------------------------------
// 2. Mascotas CRUD
// -----------------------------------------------------------------------------

function getPets() {
    $sql = "SELECT m.*, c.nombre as nombre_cliente 
            FROM mascotas m
            LEFT JOIN clientes c ON m.cliente_id = c.id
            WHERE m.activo = 1
            ORDER BY m.nombre ASC";
    return executeQuery($sql);
}

/**
 * Función unificada para insertar (ADD) o actualizar (UPDATE) una mascota.
 * El router llama a esta función como 'savePet'.
 */
function savePet($data) {
    
    $nombre = escapeString($data['nombre']);
    $especie = escapeString($data['especie']);
    $raza = escapeString($data['raza']);
    $edad = (int)$data['edad'];
    $cliente_id = (int)$data['cliente_id'];
    $problema_salud = escapeString($data['problema_salud']);

    if (isset($data['id']) && (int)$data['id'] > 0) {
        // Es una MODIFICACIÓN (UPDATE)
        $id = (int)$data['id'];
        
        $sql = "UPDATE mascotas SET 
                nombre='$nombre', especie='$especie', raza='$raza', edad=$edad, 
                cliente_id=$cliente_id, problema_salud='$problema_salud' 
                WHERE id = $id";
        return executeDML($sql);

    } else {
        // Es un ALTA (INSERT)
        $sql = "INSERT INTO mascotas (nombre, especie, raza, edad, cliente_id, problema_salud, activo) 
                VALUES ('$nombre', '$especie', '$raza', $edad, $cliente_id, '$problema_salud', 1)";
        return executeDML($sql);
    }
}

function deletePet($id) { // Recibe solo el ID, no el array $data
    $id = (int)$id; 
    // Baja Lógica para Mascotas
    $sql = "UPDATE mascotas SET activo = 0 WHERE id = $id";
    return executeDML($sql);
}

function changePetOwner($data) {
    $petId = (int)$data['petId'];
    $newOwnerId = (int)$data['newOwnerId'];

    $sql = "UPDATE mascotas SET cliente_id = $newOwnerId WHERE id = $petId";
    return executeDML($sql);
}

// Nota: Elimino las funciones originales addClient, updateClient, addPet y updatePet.
// Si las tenías definidas en otro archivo o con otro nombre, deberás adaptarlas.
?>
