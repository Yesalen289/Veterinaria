/**
 * controllers.js
 * Capa de Controlador: Maneja los eventos de usuario, la manipulación del DOM
 * y orquesta las llamadas a la capa de Modelo (VetModel).
 */

document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los contenedores principales de vistas
    const loginView = document.getElementById('login-view');
    const dashboardView = document.getElementById('dashboard-view');
    const clientsView = document.getElementById('clientes-view');
    const petsView = document.getElementById('mascotas-view');

    // Referencias de elementos UI
    const loginForm = document.getElementById('login-form');
    const loginMessage = document.getElementById('login-message');
    const logoutBtn = document.getElementById('logout-btn');
    const navButtons = document.querySelectorAll('.nav-button');
    const clientsListBody = document.getElementById('clients-list');
    const petsListBody = document.getElementById('pets-list');
    const clientFormContainer = document.getElementById('client-form-container');
    const petFormContainer = document.getElementById('pet-form-container');
    const petOwnerSelect = document.getElementById('pet-owner-id');
    const petForm = document.getElementById('pet-form');

    let allClients = []; // Caché de clientes para uso en formularios de mascotas
    let currentView = 'clientes'; // Vista activa por defecto

    // -------------------------------------------------------------------
    // 1. Control de Vistas (Flujo de la Aplicación)
    // -------------------------------------------------------------------

    /**
     * Muestra una vista y oculta las demás.
     * @param {string} viewName - 'login' o 'dashboard'.
     */
    function showMainView(viewName) {
        if (viewName === 'dashboard') {
            loginView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
            // Inicializa la vista por defecto de Clientes
            showSubView(currentView);
        } else {
            loginView.classList.remove('hidden');
            dashboardView.classList.add('hidden');
        }
    }

    /**
     * Muestra la vista de Clientes o Mascotas dentro del Dashboard.
     * @param {string} subViewName - 'clientes' o 'mascotas'.
     */
    function showSubView(subViewName) {
        currentView = subViewName;
        clientsView.classList.add('hidden');
        petsView.classList.add('hidden');

        // Remueve la clase 'active' de todos los botones de navegación
        navButtons.forEach(btn => btn.classList.remove('active', 'border-blue-600', 'text-blue-600'));
        navButtons.forEach(btn => btn.classList.add('text-gray-600'));

        if (subViewName === 'clientes') {
            clientsView.classList.remove('hidden');
            document.querySelector('.nav-button[data-view="clientes"]').classList.add('active', 'border-blue-600', 'text-blue-600');
            loadClients();
        } else if (subViewName === 'mascotas') {
            petsView.classList.remove('hidden');
            document.querySelector('.nav-button[data-view="mascotas"]').classList.add('active', 'border-blue-600', 'text-blue-600');
            loadPets();
        }
    }

    // -------------------------------------------------------------------
    // 2. Funciones de Renderizado (Render)
    // -------------------------------------------------------------------

    /**
     * Renderiza la lista de clientes en la tabla.
     * @param {Array<object>} clients - Lista de objetos cliente.
     */
    function renderClients(clients) {
        clientsListBody.innerHTML = '';
        allClients = clients; // Actualiza la caché
        document.getElementById('clients-empty-msg').classList.toggle('hidden', clients.length > 0);

        clients.forEach(client => {
            const row = clientsListBody.insertRow();
            row.className = 'hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${client.nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Tel: ${client.telefono}<br>Dir: ${client.direccion}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button data-id="${client.id}" class="edit-btn action-btn">Modificar</button>
                    <button data-id="${client.id}" class="delete-btn action-btn">Baja</button>
                </td>
            `;

            // Asignar listeners a los nuevos botones
            row.querySelector('.edit-btn').addEventListener('click', () => editClient(client.id));
            row.querySelector('.delete-btn').addEventListener('click', () => confirmDeleteClient(client.id, client.nombre));
        });
    }

    /**
     * Renderiza la lista de mascotas en la tabla.
     * @param {Array<object>} pets - Lista de objetos mascota.
     */
    function renderPets(pets) {
        petsListBody.innerHTML = '';
        document.getElementById('pets-empty-msg').classList.toggle('hidden', pets.length > 0);

        // Renderizar clientes en el <select> de cambio de dueño
        renderPetOwnerOptions(allClients);

        pets.forEach(pet => {
            // Encuentra el dueño por ID para mostrar el nombre
            const owner = allClients.find(c => c.id == pet.cliente_id);
            const ownerName = owner ? owner.nombre : 'Sin Dueño';

            const row = petsListBody.insertRow();
            row.className = 'hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${pet.nombre} (${pet.edad} años)</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${pet.especie} / ${pet.raza}<br>Salud: ${pet.problema_salud || 'OK'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${ownerName}</td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button data-id="${pet.id}" class="edit-btn action-btn">Modificar</button>
                    <button data-id="${pet.id}" class="change-owner-btn action-btn">Cambiar Dueño</button>
                    <button data-id="${pet.id}" class="delete-btn action-btn">Eliminar</button>
                </td>
            `;

            // Asignar listeners
            row.querySelector('.edit-btn').addEventListener('click', () => editPet(pet.id));
            row.querySelector('.change-owner-btn').addEventListener('click', () => promptChangeOwner(pet.id, pet.nombre));
            row.querySelector('.delete-btn').addEventListener('click', () => confirmDeletePet(pet.id, pet.nombre));
        });
    }

    /**
     * Llena el <select> de selección de dueño en el formulario de mascotas.
     * @param {Array<object>} clients - Lista de objetos cliente.
     */
    function renderPetOwnerOptions(clients) {
        petOwnerSelect.innerHTML = '<option value="">-- Seleccionar Dueño --</option>';
        clients.forEach(client => {
            const option = document.createElement('option');
            option.value = client.id;
            option.textContent = client.nombre;
            petOwnerSelect.appendChild(option);
        });
    }

    // -------------------------------------------------------------------
    // 3. Lógica de Carga de Datos
    // -------------------------------------------------------------------

    async function loadClients() {
        try {
            // Siempre cargar clientes primero, ya que las mascotas dependen de ellos
            const clients = await VetModel.getClients();
            renderClients(clients);
        } catch (error) {
            alert(`Error al cargar clientes: ${error.message}`);
        }
    }

    async function loadPets() {
        try {
            // Asegura que los clientes estén cargados para el renderizado
            await loadClients();
            const pets = await VetModel.getPets();
            renderPets(pets);
        } catch (error) {
            alert(`Error al cargar mascotas: ${error.message}`);
        }
    }

    // -------------------------------------------------------------------
    // 4. Manejo de Formularios y Acciones
    // -------------------------------------------------------------------

    // --- A. Clientes ---

    // Manejar envío del formulario de Cliente (Alta/Modificación)
    document.getElementById('client-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const clientData = Object.fromEntries(formData.entries());

        try {
            await VetModel.saveClient(clientData);
            alert(`Cliente "${clientData.nombre}" guardado con éxito.`);
            loadClients();
            clientFormContainer.classList.add('hidden'); // Ocultar formulario
        } catch (error) {
            alert(`Error al guardar cliente: ${error.message}`);
        }
    });

    // Mostrar formulario de nuevo cliente
    document.getElementById('new-client-btn').addEventListener('click', () => {
        document.getElementById('client-form').reset();
        document.getElementById('client-id').value = '';
        document.getElementById('client-form-title').textContent = 'Registrar Nuevo Cliente';
        clientFormContainer.classList.remove('hidden');
    });

    // Cancelar formulario de cliente
    document.getElementById('cancel-client-btn').addEventListener('click', () => {
        clientFormContainer.classList.add('hidden');
    });


    // Llenar formulario para modificación de cliente
    async function editClient(id) {
        const client = allClients.find(c => c.id == id);
        if (client) {
            document.getElementById('client-id').value = client.id;
            document.getElementById('client-name').value = client.nombre;
            document.getElementById('client-email').value = client.email;
            document.getElementById('client-address').value = client.direccion;
            document.getElementById('client-phone').value = client.telefono;
            document.getElementById('client-form-title').textContent = `Modificar Cliente: ${client.nombre}`;
            clientFormContainer.classList.remove('hidden');
            window.scrollTo(0, 0); // Desplazar al formulario
        }
    }

    // Eliminar Cliente (Baja)
    function confirmDeleteClient(id, name) {
        if (confirm(`¿Está seguro de dar de BAJA al cliente: ${name}?`)) {
            VetModel.deleteClient(id)
                .then(() => {
                    alert(`Cliente "${name}" dado de baja con éxito.`);
                    loadClients();
                    // También recarga mascotas por si el cliente era dueño
                    if (currentView === 'mascotas') loadPets();
                })
                .catch(error => {
                    alert(`Error al dar de baja: ${error.message}`);
                });
        }
    }

    // --- B. Mascotas ---

    // Manejar envío del formulario de Mascota (Alta/Modificación)
    petForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const petData = Object.fromEntries(formData.entries());

        try {
            await VetModel.savePet(petData);
            alert(`Mascota "${petData.nombre}" guardada con éxito.`);
            loadPets();
            petFormContainer.classList.add('hidden'); // Ocultar formulario
        } catch (error) {
            alert(`Error al guardar mascota: ${error.message}`);
        }
    });

    // Mostrar formulario de nueva mascota
    document.getElementById('new-pet-btn').addEventListener('click', () => {
        petForm.reset();
        document.getElementById('pet-id').value = '';
        document.getElementById('pet-form-title').textContent = 'Registrar Nueva Mascota';
        petFormContainer.classList.remove('hidden');
    });

    // Cancelar formulario de mascota
    document.getElementById('cancel-pet-btn').addEventListener('click', () => {
        petFormContainer.classList.add('hidden');
    });

    // Llenar formulario para modificación de mascota
    async function editPet(id) {
        // Obtenemos la lista completa de mascotas y la mascota a editar
        const pets = await VetModel.getPets();
        const pet = pets.find(p => p.id == id);

        if (pet) {
            document.getElementById('pet-id').value = pet.id;
            document.getElementById('pet-name').value = pet.nombre;
            document.getElementById('pet-species').value = pet.especie;
            document.getElementById('pet-breed').value = pet.raza;
            document.getElementById('pet-age').value = pet.edad;
            document.getElementById('pet-health').value = pet.problema_salud;
            document.getElementById('pet-owner-id').value = pet.cliente_id;
            document.getElementById('pet-form-title').textContent = `Modificar Mascota: ${pet.nombre}`;
            petFormContainer.classList.remove('hidden');
            window.scrollTo(0, 0);
        }
    }

    // Eliminar Mascota
    function confirmDeletePet(id, name) {
        if (confirm(`¿Está seguro de ELIMINAR a la mascota: ${name}?`)) {
            VetModel.deletePet(id)
                .then(() => {
                    alert(`Mascota "${name}" eliminada con éxito.`);
                    loadPets();
                })
                .catch(error => {
                    alert(`Error al eliminar mascota: ${error.message}`);
                });
        }
    }

    // Cambiar Dueño (Modificación de Cliente Asociado)
    function promptChangeOwner(petId, petName) {
        const newOwnerId = prompt(`Mascota: ${petName}\nIngrese el ID del NUEVO DUEÑO:`);

        if (newOwnerId && !isNaN(parseInt(newOwnerId))) {
            const ownerExists = allClients.some(c => c.id == parseInt(newOwnerId));

            if (!ownerExists) {
                alert("Error: El ID de cliente ingresado no existe.");
                return;
            }

            VetModel.changePetOwner(petId, parseInt(newOwnerId))
                .then(() => {
                    alert(`El dueño de ${petName} ha sido cambiado con éxito al Cliente ID: ${newOwnerId}.`);
                    loadPets();
                })
                .catch(error => {
                    alert(`Error al cambiar de dueño: ${error.message}`);
                });
        } else if (newOwnerId !== null) {
            alert("Operación cancelada o ID de dueño inválido.");
        }
    }

    // -------------------------------------------------------------------
    // 5. Inicialización y Eventos de Autenticación
    // -------------------------------------------------------------------

    // Listener de Login
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const loginBtn = document.getElementById('login-btn');

        loginBtn.textContent = 'Ingresando...';
        loginBtn.disabled = true;
        loginMessage.classList.add('hidden');

        try {
            const success = await VetModel.login(username, password);
            if (success) {
                showMainView('dashboard');
            } else {
                loginMessage.textContent = 'Usuario o Contraseña incorrectos.';
                loginMessage.classList.remove('hidden');
            }
        } catch (error) {
            loginMessage.textContent = error.message;
            loginMessage.classList.remove('hidden');
        } finally {
            loginBtn.textContent = 'Ingresar';
            loginBtn.disabled = false;
        }
    });

    // Listener de Cerrar Sesión
    logoutBtn.addEventListener('click', () => {
        VetModel.logout();
        showMainView('login');
        // Limpiar formulario y mensajes
        loginForm.reset();
        loginMessage.classList.add('hidden');
    });

    // Listeners de Navegación (Clientes/Mascotas)
    navButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const view = e.target.getAttribute('data-view');
            showSubView(view);
        });
    });

    // Al cargar la aplicación, iniciar en la vista de Login
    showMainView('login');
});
