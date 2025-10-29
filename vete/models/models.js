/**
 * models.js
 * Capa de Modelo: Abstrae la lógica de comunicación con el Backend (API PHP).
 * Expone métodos para el CRUD de Clientes, Mascotas y la Autenticación.
 */

const API_URL = './api/api.php';

// Variable para almacenar el token de autenticación del usuario (Seguridad)
let authToken = null;

// -------------------------------------------------------------------
// 1. Funciones de Utilidad para la Comunicación
// -------------------------------------------------------------------

/**
 * Función genérica para realizar peticiones POST a la API.
 * @param {string} action - La acción que el backend debe ejecutar.
 * @param {object} data - Los datos a enviar al backend.
 * @returns {Promise<object>} - La respuesta de la API.
 */
async function apiFetch(action, data = {}) {
    const payload = {
        action: action,
        auth_token: authToken, // Enviar el token en cada petición (Seguridad)
        ...data
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();

        if (result.success === false) {
            // Si la API responde con éxito=false, es un error de negocio o de datos.
            throw new Error(result.message || 'Error en la operación del backend.');
        }

        return result;

    } catch (error) {
        console.error('Error al comunicarse con la API:', error.message);
        // Lanzar un error para que el Controlador pueda manejarlo y mostrarlo.
        throw new Error(`Fallo en la comunicación con el servidor: ${error.message}`);
    }
}

// -------------------------------------------------------------------
// 2. Lógica de Autenticación
// -------------------------------------------------------------------

/**
 * Intenta autenticar al usuario.
 * @param {string} username - Nombre de usuario.
 * @param {string} password - Contraseña.
 * @returns {Promise<boolean>} - True si el login fue exitoso.
 */
async function login(username, password) {
    const result = await apiFetch('login', { username, password });
    if (result.success && result.data && result.data.token) {
        authToken = result.data.token; // Almacena el token (Seguridad)
        return true;
    }
    return false;
}

/**
 * Cierra la sesión y limpia el token.
 */
function logout() {
    authToken = null;
    // Opcional: Llamada al backend para invalidar el token si fuera necesario.
}


// -------------------------------------------------------------------
// 3. Lógica de Clientes (CRUD)
// -------------------------------------------------------------------

async function getClients() {
    const result = await apiFetch('getClients');
    return result.data || [];
}

/**
 * Guarda (Alta o Modificación) de un cliente.
 * @param {object} clientData - Datos del cliente. Debe incluir 'id' para modificar.
 */
async function saveClient(clientData) {
    const action = clientData.id ? 'updateClient' : 'addClient';
    return apiFetch(action, clientData);
}

async function deleteClient(clientId) {
    return apiFetch('deleteClient', { id: clientId });
}

// -------------------------------------------------------------------
// 4. Lógica de Mascotas (CRUD + Cambio de Dueño)
// -------------------------------------------------------------------

async function getPets() {
    const result = await apiFetch('getPets');
    return result.data || [];
}

/**
 * Guarda (Alta o Modificación) de una mascota.
 * @param {object} petData - Datos de la mascota. Debe incluir 'id' para modificar.
 */
async function savePet(petData) {
    const action = petData.id ? 'updatePet' : 'addPet';
    return apiFetch(action, petData);
}

async function deletePet(petId) {
    return apiFetch('deletePet', { id: petId });
}

/**
 * Actualiza el cliente asociado a una mascota (Cambio de Dueño).
 * @param {number} petId - ID de la mascota.
 * @param {number} newOwnerId - Nuevo ID del cliente.
 */
async function changePetOwner(petId, newOwnerId) {
    return apiFetch('changePetOwner', { petId, newOwnerId });
}

// -------------------------------------------------------------------
// 5. Exportación del Módulo de Modelo
// -------------------------------------------------------------------

// Se crea un objeto global para empaquetar todas las funciones.
const VetModel = {
    login,
    logout,
    getClients,
    saveClient,
    deleteClient,
    getPets,
    savePet,
    deletePet,
    changePetOwner
};
