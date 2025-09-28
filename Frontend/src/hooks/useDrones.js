import { useState, useCallback } from 'react';
import { droneApi } from '../api/droneApi';

export const useDrones = () => {
  const [drones, setDrones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDrones = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const dronesData = await droneApi.getAllDrones();
      setDrones(dronesData);
    } catch (err) {
      setError(err.message || 'Failed to fetch drones');
      console.error('Error fetching drones:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAvailableDrones = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const dronesData = await droneApi.getAvailableDrones();
      return dronesData;
    } catch (err) {
      setError(err.message || 'Failed to fetch available drones');
      console.error('Error fetching available drones:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getDroneBySerialNumber = useCallback(async (serialNumber) => {
    try {
      setLoading(true);
      setError(null);
      const drone = await droneApi.getDroneBySerialNumber(serialNumber);
      return drone;
    } catch (err) {
      setError(err.message || `Failed to fetch drone ${serialNumber}`);
      console.error('Error fetching drone:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const registerDrone = useCallback(async (droneData) => {
    try {
      setLoading(true);
      setError(null);
      const newDrone = await droneApi.registerDrone(droneData);
      // Add the new drone to the current list
      setDrones(prevDrones => [...prevDrones, newDrone]);
      return newDrone;
    } catch (err) {
      setError(err.message || 'Failed to register drone');
      console.error('Error registering drone:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDrone = useCallback(async (serialNumber, medicationIds) => {
    try {
      setLoading(true);
      setError(null);
      const loadedDrone = await droneApi.loadDrone(serialNumber, medicationIds);
      // Update the drone in the current list
      setDrones(prevDrones =>
        prevDrones.map(drone =>
          drone.serialNumber === serialNumber ? loadedDrone : drone
        )
      );
      return loadedDrone;
    } catch (err) {
      setError(err.message || 'Failed to load drone');
      console.error('Error loading drone:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getBatteryLevel = useCallback(async (serialNumber) => {
    try {
      const batteryLevel = await droneApi.getBatteryLevel(serialNumber);
      // Update the battery level in the current drone list
      setDrones(prevDrones =>
        prevDrones.map(drone =>
          drone.serialNumber === serialNumber 
            ? { ...drone, batteryCapacity: batteryLevel }
            : drone
        )
      );
      return batteryLevel;
    } catch (err) {
      setError(err.message || 'Failed to get battery level');
      console.error('Error getting battery level:', err);
      throw err;
    }
  }, []);

  const getLoadedMedications = useCallback(async (serialNumber) => {
    try {
      const medications = await droneApi.getLoadedMedications(serialNumber);
      return medications;
    } catch (err) {
      setError(err.message || 'Failed to get loaded medications');
      console.error('Error getting loaded medications:', err);
      return [];
    }
  }, []);

  return {
    drones,
    loading,
    error,
    fetchDrones,
    fetchAvailableDrones,
    getDroneBySerialNumber,
    registerDrone,
    loadDrone,
    getBatteryLevel,
    getLoadedMedications,
  };
};