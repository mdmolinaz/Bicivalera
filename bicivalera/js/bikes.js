// Historial de viajes
let travelHistory = [];

// Cargar historial desde localStorage
function loadTravelHistory() {
    const savedHistory = localStorage.getItem('biciValeraTravelHistory');
    if (savedHistory) {
        travelHistory = JSON.parse(savedHistory);
    }
}

// Guardar historial en localStorage
function saveTravelHistory() {
    localStorage.setItem('biciValeraTravelHistory', JSON.stringify(travelHistory));
}

// Registrar un nuevo viaje
function registerTravel(bikeCode, startStationId, startTime) {
    const travel = {
        id: Date.now(),
        bikeCode: bikeCode,
        startStationId: parseInt(startStationId),
        startTime: startTime,
        endStationId: null,
        endTime: null,
        duration: null
    };
    
    travelHistory.push(travel);
    saveTravelHistory();
    return travel.id;
}

// Finalizar un viaje
function completeTravel(bikeCode, endStationId, endTime) {
    // Buscar el viaje activo para esta bicicleta
    const activeTravel = travelHistory.find(travel => 
        travel.bikeCode === bikeCode && travel.endTime === null
    );
    
    if (activeTravel) {
        activeTravel.endStationId = parseInt(endStationId);
        activeTravel.endTime = endTime;
        activeTravel.duration = calculateDuration(activeTravel.startTime, endTime);
        
        saveTravelHistory();
        return activeTravel;
    }
    
    return null;
}

// Calcular duración del viaje en minutos
function calculateDuration(startTime, endTime) {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end - start;
    return Math.round(diffMs / (1000 * 60)); // Convertir a minutos
}

// Obtener todos los viajes
function getAllTravels() {
    return travelHistory;
}

// Obtener bicicletas actualmente en uso
function getBikesInUse() {
    const bikesInUse = [];
    
    travelHistory.forEach(travel => {
        if (travel.endTime === null) {
            bikesInUse.push({
                bikeCode: travel.bikeCode,
                startStationId: travel.startStationId,
                startTime: travel.startTime
            });
        }
    });
    
    return bikesInUse;
}

// Cargar historial al iniciar
loadTravelHistory();