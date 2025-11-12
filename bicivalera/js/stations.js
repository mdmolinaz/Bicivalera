// Datos de las estaciones de bicicletas
const stations = [
    { id: 1, name: "Estación Centro", location: "Plaza Bolívar", bikes: [] },
    { id: 2, name: "Estación Universidad", location: "Av. Principal", bikes: [] },
    { id: 3, name: "Estación Mercado", location: "Mercado Municipal", bikes: [] },
    { id: 4, name: "Estación Parque", location: "Parque La Isla", bikes: [] },
    { id: 5, name: "Estación Terminal", location: "Terminal de Pasajeros", bikes: [] }
];

// Inicializar las estaciones con bicicletas
function initializeStations() {
    stations.forEach(station => {
        // Cada estación comienza con 5 bicicletas
        for (let i = 1; i <= 5; i++) {
            station.bikes.push({
                id: `${station.id}-${i}`,
                code: `BIC-${station.id}${i}`,
                available: true
            });
        }
    });
    
    // Guardar en localStorage
    saveStationsToStorage();
}

// Guardar estaciones en localStorage
function saveStationsToStorage() {
    localStorage.setItem('biciValeraStations', JSON.stringify(stations));
}

// Cargar estaciones desde localStorage
function loadStationsFromStorage() {
    const savedStations = localStorage.getItem('biciValeraStations');
    if (savedStations) {
        const parsedStations = JSON.parse(savedStations);
        // Reemplazar el contenido del array stations
        stations.length = 0;
        parsedStations.forEach(station => stations.push(station));
    } else {
        initializeStations();
    }
}

// Obtener todas las estaciones
function getAllStations() {
    return stations;
}

// Obtener una estación por ID
function getStationById(stationId) {
    return stations.find(station => station.id === parseInt(stationId));
}

// Obtener bicicletas disponibles en una estación
function getAvailableBikes(stationId) {
    const station = getStationById(stationId);
    if (station) {
        return station.bikes.filter(bike => bike.available);
    }
    return [];
}

// Obtener bicicleta por código
function getBikeByCode(bikeCode) {
    for (const station of stations) {
        const bike = station.bikes.find(b => b.code === bikeCode);
        if (bike) {
            return { bike, station };
        }
    }
    return null;
}

// Actualizar el estado de una bicicleta
function updateBikeStatus(bikeCode, available, stationId = null) {
    for (const station of stations) {
        const bikeIndex = station.bikes.findIndex(b => b.code === bikeCode);
        if (bikeIndex !== -1) {
            // Si se especifica una nueva estación, mover la bicicleta
            if (stationId && station.id !== parseInt(stationId)) {
                const bike = station.bikes[bikeIndex];
                bike.available = available;
                
                // Remover de la estación actual
                station.bikes.splice(bikeIndex, 1);
                
                // Agregar a la nueva estación
                const newStation = getStationById(stationId);
                if (newStation) {
                    newStation.bikes.push(bike);
                }
            } else {
                // Solo actualizar disponibilidad
                station.bikes[bikeIndex].available = available;
            }
            
            saveStationsToStorage();
            return true;
        }
    }
    return false;
}

// Cargar estaciones al iniciar
loadStationsFromStorage();