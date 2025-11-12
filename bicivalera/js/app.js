// Variables globales
let currentView = 'borrow';

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateUI();
});

// Inicializar la aplicación
function initializeApp() {
    loadStationsIntoSelects();
    updateStationsStatus();
    updateTravelHistory();
}

// Configurar event listeners
function setupEventListeners() {
    // Botones de cambio de vista
    document.getElementById('borrowBtn').addEventListener('click', () => switchView('borrow'));
    document.getElementById('returnBtn').addEventListener('click', () => switchView('return'));
    
    // Confirmación de acciones
    document.getElementById('confirmBorrow').addEventListener('click', confirmBorrow);
    document.getElementById('confirmReturn').addEventListener('click', confirmReturn);
    
    // Cambios en selects
    document.getElementById('borrowStation').addEventListener('change', updateAvailableBikes);
    document.getElementById('returnStation').addEventListener('change', updateBorrowedBikes);
    
    // Modal
    document.querySelector('.close').addEventListener('click', closeModal);
    document.getElementById('modalClose').addEventListener('click', closeModal);
}

// Cambiar entre vistas
function switchView(view) {
    currentView = view;
    
    // Ocultar todas las secciones
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar la sección activa
    document.getElementById(`${view}Section`).classList.add('active');
    
    // Actualizar UI según la vista
    if (view === 'borrow') {
        updateAvailableBikes();
    } else if (view === 'return') {
        updateBorrowedBikes();
    }
}

// Cargar estaciones en los selects
function loadStationsIntoSelects() {
    const borrowSelect = document.getElementById('borrowStation');
    const returnSelect = document.getElementById('returnStation');
    
    // Limpiar opciones existentes (excepto la primera)
    while (borrowSelect.options.length > 1) borrowSelect.remove(1);
    while (returnSelect.options.length > 1) returnSelect.remove(1);
    
    // Agregar estaciones
    const stations = getAllStations();
    stations.forEach(station => {
        const option1 = document.createElement('option');
        option1.value = station.id;
        option1.textContent = `${station.name} - ${station.location}`;
        borrowSelect.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = station.id;
        option2.textContent = `${station.name} - ${station.location}`;
        returnSelect.appendChild(option2);
    });
}

// Actualizar bicicletas disponibles según estación seleccionada
function updateAvailableBikes() {
    const stationId = document.getElementById('borrowStation').value;
    const bikesSelect = document.getElementById('availableBikes');
    
    // Limpiar opciones
    while (bikesSelect.options.length > 0) bikesSelect.remove(0);
    
    if (!stationId) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = '-- Primero selecciona una estación --';
        bikesSelect.appendChild(option);
        return;
    }
    
    const availableBikes = getAvailableBikes(stationId);
    
    if (availableBikes.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = '-- No hay bicicletas disponibles --';
        bikesSelect.appendChild(option);
    } else {
        availableBikes.forEach(bike => {
            const option = document.createElement('option');
            option.value = bike.code;
            option.textContent = `Bicicleta ${bike.code}`;
            bikesSelect.appendChild(option);
        });
    }
}

// Actualizar bicicletas en uso para devolución
function updateBorrowedBikes() {
    const bikesSelect = document.getElementById('borrowedBikes');
    const bikesInUse = getBikesInUse();
    
    // Limpiar opciones
    while (bikesSelect.options.length > 0) bikesSelect.remove(0);
    
    if (bikesInUse.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = '-- No hay bicicletas en uso --';
        bikesSelect.appendChild(option);
    } else {
        bikesInUse.forEach(bike => {
            const station = getStationById(bike.startStationId);
            const option = document.createElement('option');
            option.value = bike.bikeCode;
            option.textContent = `Bicicleta ${bike.bikeCode} (Retirada de: ${station.name})`;
            bikesSelect.appendChild(option);
        });
    }
}

// Confirmar retiro de bicicleta
function confirmBorrow() {
    const stationId = document.getElementById('borrowStation').value;
    const bikeCode = document.getElementById('availableBikes').value;
    
    if (!stationId || !bikeCode) {
        showModal('Error', 'Por favor, selecciona una estación y una bicicleta.');
        return;
    }
    
    // Actualizar estado de la bicicleta
    const success = updateBikeStatus(bikeCode, false);
    
    if (success) {
        // Registrar el viaje
        registerTravel(bikeCode, stationId, new Date().toISOString());
        
        showModal(
            'Éxito', 
            `Has retirado la bicicleta ${bikeCode} correctamente. ¡Disfruta tu viaje!`
        );
        
        // Actualizar UI
        updateUI();
    } else {
        showModal('Error', 'Ha ocurrido un error al retirar la bicicleta.');
    }
}

// Confirmar devolución de bicicleta
function confirmReturn() {
    const stationId = document.getElementById('returnStation').value;
    const bikeCode = document.getElementById('borrowedBikes').value;
    
    if (!stationId || !bikeCode) {
        showModal('Error', 'Por favor, selecciona una estación y una bicicleta.');
        return;
    }
    
    // Actualizar estado de la bicicleta
    const success = updateBikeStatus(bikeCode, true, stationId);
    
    if (success) {
        // Finalizar el viaje
        const travel = completeTravel(bikeCode, stationId, new Date().toISOString());
        
        let message = `Has devuelto la bicicleta ${bikeCode} correctamente.`;
        if (travel) {
            message += ` Tiempo de uso: ${travel.duration} minutos.`;
        }
        
        showModal('Éxito', message);
        
        // Actualizar UI
        updateUI();
    } else {
        showModal('Error', 'Ha ocurrido un error al devolver la bicicleta.');
    }
}

// Actualizar estado de las estaciones en la UI
function updateStationsStatus() {
    const stationsContainer = document.getElementById('stationsStatus');
    const stations = getAllStations();
    
    stationsContainer.innerHTML = '';
    
    stations.forEach(station => {
        const availableBikes = station.bikes.filter(bike => bike.available).length;
        const inUseBikes = station.bikes.length - availableBikes;
        
        const stationCard = document.createElement('div');
        stationCard.className = 'station-card';
        stationCard.innerHTML = `
            <h3>${station.name}</h3>
            <p>${station.location}</p>
            <div class="station-info">
                <span>Disponibles:</span>
                <span class="bike-count available">${availableBikes}</span>
            </div>
            <div class="station-info">
                <span>En uso:</span>
                <span class="bike-count in-use">${inUseBikes}</span>
            </div>
        `;
        
        stationsContainer.appendChild(stationCard);
    });
}

// Actualizar historial de viajes en la UI
function updateTravelHistory() {
    const historyContainer = document.getElementById('travelHistory');
    const travels = getAllTravels();
    
    if (travels.length === 0) {
        historyContainer.innerHTML = '<p>No hay viajes registrados aún.</p>';
        return;
    }
    
    // Ordenar viajes por fecha (más recientes primero)
    const sortedTravels = [...travels].sort((a, b) => {
        const timeA = a.endTime || a.startTime;
        const timeB = b.endTime || b.startTime;
        return new Date(timeB) - new Date(timeA);
    });
    
    historyContainer.innerHTML = '';
    
    sortedTravels.forEach(travel => {
        const startStation = getStationById(travel.startStationId);
        const endStation = travel.endStationId ? getStationById(travel.endStationId) : null;
        
        const travelItem = document.createElement('div');
        travelItem.className = 'travel-item';
        
        let content = `
            <div class="travel-details">
                <div><strong>Bicicleta:</strong> ${travel.bikeCode}</div>
                <div><strong>Origen:</strong> ${startStation.name}</div>
        `;
        
        if (travel.endTime) {
            content += `
                <div><strong>Destino:</strong> ${endStation.name}</div>
                <div class="travel-time"><strong>Duración:</strong> ${travel.duration} minutos</div>
            `;
        } else {
            content += `
                <div><strong>Estado:</strong> En curso</div>
                <div class="travel-time"><strong>Inicio:</strong> ${formatDate(travel.startTime)}</div>
            `;
        }
        
        content += `</div>`;
        travelItem.innerHTML = content;
        historyContainer.appendChild(travelItem);
    });
}

// Formatear fecha para mostrar
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('es-ES');
}

// Actualizar toda la UI
function updateUI() {
    updateStationsStatus();
    updateTravelHistory();
    
    if (currentView === 'borrow') {
        updateAvailableBikes();
    } else if (currentView === 'return') {
        updateBorrowedBikes();
    }
}

// Mostrar modal
function showModal(title, message) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('infoModal').style.display = 'block';
}

// Cerrar modal
function closeModal() {
    document.getElementById('infoModal').style.display = 'none';
}