import React from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
} from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import LoadingDrone from '../components/LoadingDrone';

const LoadDronePage = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleDroneLoaded = (loadedDrone) => {
    // Could show a success message or redirect
    console.log('Drone loaded successfully:', loadedDrone);
    // Optionally navigate back to dashboard after successful load
    setTimeout(() => {
      navigate('/dashboard');
    }, 2000);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Load Drone with Medications
        </Typography>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={handleBack}
        >
          Back to Dashboard
        </Button>
      </Box>

      <Typography variant="body1" color="text.secondary" paragraph>
        Select an available drone and medications to load for delivery. 
        Drones must have at least 25% battery capacity and be in IDLE or LOADING state.
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <LoadingDrone onDroneLoaded={handleDroneLoaded} />
      </Paper>
    </Box>
  );
};

export default LoadDronePage;