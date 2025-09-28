import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  Button,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  Grid,
  List,
  ListItem,
  Paper,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import SendIcon from '@mui/icons-material/Send';
import { droneApi, medicationApi } from '../api/droneApi';

const LoadingDrone = ({ onDroneLoaded }) => {
  const [availableDrones, setAvailableDrones] = useState([]);
  const [availableMedications, setAvailableMedications] = useState([]);
  const [selectedDrone, setSelectedDrone] = useState('');
  const [selectedMedications, setSelectedMedications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [dronesData, medicationsData] = await Promise.all([
        droneApi.getAvailableDrones(),
        medicationApi.getAllMedications(),
      ]);
      
      setAvailableDrones(dronesData);
      // Filter medications that are not already assigned to a drone
      setAvailableMedications(medicationsData.filter(med => !med.drone));
    } catch (err) {
      setError('Failed to load data: ' + err.message);
    } finally {
      setLoadingData(false);
    }
  };

  const handleDroneChange = (event) => {
    setSelectedDrone(event.target.value);
    setSelectedMedications([]); // Reset medications when drone changes
    setError('');
    setSuccess('');
  };

  const handleMedicationChange = (event) => {
    const value = event.target.value;
    setSelectedMedications(typeof value === 'string' ? value.split(',') : value);
    setError('');
    setSuccess('');
  };

  const calculateTotalWeight = () => {
    return selectedMedications.reduce((total, medId) => {
      const medication = availableMedications.find(med => med.id === parseInt(medId));
      return total + (medication ? medication.weight : 0);
    }, 0);
  };

  const getSelectedDroneData = () => {
    return availableDrones.find(drone => drone.serialNumber === selectedDrone);
  };

  const canLoadMedications = () => {
    if (!selectedDrone || selectedMedications.length === 0) return false;
    
    const drone = getSelectedDroneData();
    const totalWeight = calculateTotalWeight();
    
    return drone && totalWeight <= drone.weightLimit;
  };

  const handleLoadDrone = async () => {
    if (!canLoadMedications()) return;

    try {
      setLoading(true);
      setError('');
      
      const medicationIds = selectedMedications.map(id => parseInt(id));
      const loadedDrone = await droneApi.loadDrone(selectedDrone, medicationIds);
      
      setSuccess(`Successfully loaded ${selectedMedications.length} medications onto drone ${selectedDrone}`);
      
      // Reset form
      setSelectedDrone('');
      setSelectedMedications([]);
      
      // Refresh data
      await fetchData();
      
      if (onDroneLoaded) {
        onDroneLoaded(loadedDrone);
      }
    } catch (err) {
      setError(err.message || 'Failed to load drone');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
        <CircularProgress />
      </Box>
    );
  }

  const selectedDroneData = getSelectedDroneData();
  const totalWeight = calculateTotalWeight();
  const weightExceeded = selectedDroneData && totalWeight > selectedDroneData.weightLimit;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Load Drone with Medications
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Drone Selection */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Select Drone</InputLabel>
              <Select
                value={selectedDrone}
                label="Select Drone"
                onChange={handleDroneChange}
                disabled={availableDrones.length === 0}
              >
                {availableDrones.map((drone) => (
                  <MenuItem key={drone.serialNumber} value={drone.serialNumber}>
                    {drone.serialNumber} ({drone.model} - {drone.weightLimit}g, {drone.batteryCapacity}% battery)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {availableDrones.length === 0 && (
              <Alert severity="warning">
                No drones available for loading. Drones must be in IDLE or LOADING state with battery ≥25%.
              </Alert>
            )}
          </Grid>

          {/* Medication Selection */}
          <Grid item xs={12} md={6}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Select Medications</InputLabel>
              <Select
                multiple
                value={selectedMedications}
                label="Select Medications"
                onChange={handleMedicationChange}
                disabled={!selectedDrone || availableMedications.length === 0}
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => {
                      const medication = availableMedications.find(med => med.id === parseInt(value));
                      return (
                        <Chip 
                          key={value} 
                          label={medication ? `${medication.name} (${medication.weight}g)` : value}
                          size="small"
                        />
                      );
                    })}
                  </Box>
                )}
              >
                {availableMedications.map((medication) => (
                  <MenuItem key={medication.id} value={medication.id}>
                    <Checkbox checked={selectedMedications.indexOf(medication.id.toString()) > -1} />
                    <ListItemText 
                      primary={`${medication.name} (${medication.weight}g)`}
                      secondary={medication.code}
                    />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {availableMedications.length === 0 && (
              <Alert severity="info">
                No medications available for loading.
              </Alert>
            )}
          </Grid>
        </Grid>

        {/* Load Summary */}
        {selectedDroneData && selectedMedications.length > 0 && (
          <Paper sx={{ p: 2, mt: 2, bgcolor: 'grey.50' }}>
            <Typography variant="h6" gutterBottom>
              Load Summary
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2">
                  <strong>Drone:</strong> {selectedDroneData.serialNumber}
                </Typography>
                <Typography variant="body2">
                  <strong>Model:</strong> {selectedDroneData.model}
                </Typography>
                <Typography variant="body2">
                  <strong>Weight Capacity:</strong> {selectedDroneData.weightLimit}g
                </Typography>
                <Typography variant="body2">
                  <strong>Battery:</strong> {selectedDroneData.batteryCapacity}%
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="body2">
                  <strong>Selected Medications:</strong> {selectedMedications.length}
                </Typography>
                <Typography 
                  variant="body2" 
                  color={weightExceeded ? 'error' : 'success'}
                >
                  <strong>Total Weight:</strong> {totalWeight.toFixed(1)}g / {selectedDroneData.weightLimit}g
                </Typography>
                {weightExceeded && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    Total weight exceeds drone capacity!
                  </Alert>
                )}
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom>
              Selected Medications:
            </Typography>
            <List dense>
              {selectedMedications.map((medId) => {
                const medication = availableMedications.find(med => med.id === parseInt(medId));
                return medication ? (
                  <ListItem key={medId} sx={{ pl: 0 }}>
                    <ListItemText
                      primary={`${medication.name} (${medication.weight}g)`}
                      secondary={medication.code}
                    />
                  </ListItem>
                ) : null;
              })}
            </List>
          </Paper>
        )}

        {/* Load Button */}
        <Box mt={3}>
          <LoadingButton
            fullWidth
            variant="contained"
            size="large"
            loading={loading}
            disabled={!canLoadMedications() || weightExceeded}
            onClick={handleLoadDrone}
            startIcon={<SendIcon />}
          >
            Load Drone
          </LoadingButton>
        </Box>
      </CardContent>
    </Card>
  );
};

export default LoadingDrone;