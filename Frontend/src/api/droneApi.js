export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/swagger-ui.html';

// Derive a root origin (strip trailing /api if present) for swagger docs
const rootOrigin = API_BASE_URL.replace(/\/?api\/?$/i, '');

// Allow explicit override; otherwise provide common swagger UI candidates
export const SWAGGER_UI_URL = process.env.REACT_APP_SWAGGER_UI_URL || `${rootOrigin}/swagger-ui.html`;
export const SWAGGER_UI_INDEX_URL = `${rootOrigin}/swagger-ui/index.html`;

// Helper to get the first reachable swagger URL (basic HEAD attempts)
export async function resolveSwaggerUrl() {
  const candidates = [
    process.env.REACT_APP_SWAGGER_UI_URL,
    `${rootOrigin}/swagger-ui.html`,
    `${rootOrigin}/swagger-ui/index.html`,
    `${API_BASE_URL}/swagger-ui.html`,
    `${API_BASE_URL}/swagger-ui/index.html`,
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (res.ok) return url;
    } catch (_) {
      // ignore and continue
    }
  }
  return candidates[0];
}

// Drone API calls
export const droneApi = {
  // Get all drones
  getAllDrones: async () => {
    const response = await fetch(`${API_BASE_URL}/drones`);
    if (!response.ok) {
      throw new Error('Failed to fetch drones');
    }
    return response.json();
  },

  // Get available drones for loading
  getAvailableDrones: async () => {
    const response = await fetch(`${API_BASE_URL}/drones/available`);
    if (!response.ok) {
      throw new Error('Failed to fetch available drones');
    }
    return response.json();
  },

  // Get drone by serial number
  getDroneBySerialNumber: async (serialNumber) => {
    const response = await fetch(`${API_BASE_URL}/drones/${serialNumber}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch drone ${serialNumber}`);
    }
    return response.json();
  },

  // Register a new drone
  registerDrone: async (droneData) => {
    const response = await fetch(`${API_BASE_URL}/drones/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(droneData),
    });
    if (!response.ok) {
      throw new Error('Failed to register drone');
    }
    return response.json();
  },

  // Load medications onto a drone
  loadDrone: async (serialNumber, medicationIds) => {
    const response = await fetch(`${API_BASE_URL}/drones/${serialNumber}/load`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(medicationIds),
    });
    if (!response.ok) {
      throw new Error('Failed to load drone');
    }
    return response.json();
  },

  // Get loaded medications for a drone
  getLoadedMedications: async (serialNumber) => {
    const response = await fetch(`${API_BASE_URL}/drones/${serialNumber}/medications`);
    if (!response.ok) {
      throw new Error('Failed to fetch loaded medications');
    }
    return response.json();
  },

  // Get battery level of a drone
  getBatteryLevel: async (serialNumber) => {
    const response = await fetch(`${API_BASE_URL}/drones/${serialNumber}/battery`);
    if (!response.ok) {
      throw new Error('Failed to fetch battery level');
    }
    return response.json();
  },
};

// Medication API calls
export const medicationApi = {
  // Get all medications
  getAllMedications: async () => {
    const response = await fetch(`${API_BASE_URL}/medications`);
    if (!response.ok) {
      throw new Error('Failed to fetch medications');
    }
    return response.json();
  },

  // Get medication by ID
  getMedicationById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/medications/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch medication ${id}`);
    }
    return response.json();
  },

  // Add a new medication
  addMedication: async (medicationData) => {
    const response = await fetch(`${API_BASE_URL}/medications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(medicationData),
    });
    if (!response.ok) {
      throw new Error('Failed to add medication');
    }
    return response.json();
  },

  // Delete medication by ID
  deleteMedication: async (id) => {
    const response = await fetch(`${API_BASE_URL}/medications/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      throw new Error('Failed to delete medication');
    }
    return response.ok;
  },
};

export default { droneApi, medicationApi };