import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Card,
  CardContent,
  Typography,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import { droneApi } from '../api/droneApi';

const DroneForm = ({ onDroneRegistered }) => {
  const [formData, setFormData] = useState({
    serialNumber: '',
    model: '',
    weightLimit: '',
    batteryCapacity: '',
    state: 'IDLE',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const droneModels = [
    { value: 'LIGHTWEIGHT', label: 'Lightweight (125g max)' },
    { value: 'MIDDLEWEIGHT', label: 'Middleweight (250g max)' },
    { value: 'CRUISERWEIGHT', label: 'Cruiserweight (375g max)' },
    { value: 'HEAVYWEIGHT', label: 'Heavyweight (500g max)' },
  ];

  const droneStates = [
    { value: 'IDLE', label: 'Idle' },
    { value: 'LOADING', label: 'Loading' },
    { value: 'LOADED', label: 'Loaded' },
    { value: 'DELIVERING', label: 'Delivering' },
    { value: 'DELIVERED', label: 'Delivered' },
    { value: 'RETURNING', label: 'Returning' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Auto-set weight limit based on model
    if (name === 'model') {
      const modelLimits = {
        LIGHTWEIGHT: 125,
        MIDDLEWEIGHT: 250,
        CRUISERWEIGHT: 375,
        HEAVYWEIGHT: 500,
      };
      setFormData(prev => ({
        ...prev,
        [name]: value,
        weightLimit: modelLimits[value] || '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const droneData = {
        ...formData,
        weightLimit: parseFloat(formData.weightLimit),
        batteryCapacity: parseInt(formData.batteryCapacity),
      };

      const newDrone = await droneApi.registerDrone(droneData);
      setSuccess(`Drone ${newDrone.serialNumber} registered successfully!`);
      setFormData({
        serialNumber: '',
        model: '',
        weightLimit: '',
        batteryCapacity: '',
        state: 'IDLE',
      });

      if (onDroneRegistered) {
        onDroneRegistered(newDrone);
      }
    } catch (err) {
      setError(err.message || 'Failed to register drone');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Register New Drone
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

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Serial Number"
                name="serialNumber"
                value={formData.serialNumber}
                onChange={handleChange}
                required
                inputProps={{ maxLength: 100 }}
                helperText="Maximum 100 characters"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Model</InputLabel>
                <Select
                  name="model"
                  value={formData.model}
                  label="Model"
                  onChange={handleChange}
                >
                  {droneModels.map((model) => (
                    <MenuItem key={model.value} value={model.value}>
                      {model.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Weight Limit (grams)"
                name="weightLimit"
                type="number"
                value={formData.weightLimit}
                onChange={handleChange}
                required
                inputProps={{ min: 0, max: 500, step: 0.1 }}
                helperText="Maximum 500g"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Battery Capacity (%)"
                name="batteryCapacity"
                type="number"
                value={formData.batteryCapacity}
                onChange={handleChange}
                required
                inputProps={{ min: 0, max: 100 }}
                helperText="0-100%"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>State</InputLabel>
                <Select
                  name="state"
                  value={formData.state}
                  label="State"
                  onChange={handleChange}
                >
                  {droneStates.map((state) => (
                    <MenuItem key={state.value} value={state.value}>
                      {state.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {loading ? 'Registering...' : 'Register Drone'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </CardContent>
    </Card>
  );
};

export default DroneForm;