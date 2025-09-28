import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  Button,
  Grid,
  Alert,
} from '@mui/material';
import { Add as AddIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import DroneList from '../components/DroneList';
import DroneForm from '../components/DroneForm';
import { useDrones } from '../hooks/useDrones';

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const Dashboard = () => {
  const [tabValue, setTabValue] = useState(0);
  const navigate = useNavigate();
  const { drones, loading, error, fetchDrones } = useDrones();

  useEffect(() => {
    fetchDrones();
  }, [fetchDrones]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleDroneRegistered = (newDrone) => {
    fetchDrones(); // Refresh the drone list
  };

  const handleDroneUpdate = (updatedDrone) => {
    fetchDrones(); // Refresh the drone list
  };

  const handleRefresh = () => {
    fetchDrones();
  };

  const handleLoadDrone = () => {
    navigate('/load-drone');
  };

  const availableDronesCount = drones.filter(drone => 
    (drone.state === 'IDLE' || drone.state === 'LOADING') && drone.batteryCapacity >= 25
  ).length;

  const lowBatteryDronesCount = drones.filter(drone => 
    drone.batteryCapacity < 25
  ).length;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Drone Management Dashboard
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            sx={{ mr: 2 }}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleLoadDrone}
          >
            Load Drone
          </Button>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {drones.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Drones
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="success.main">
              {availableDronesCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Available for Loading
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="warning.main">
              {drones.filter(d => d.state === 'DELIVERING').length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Currently Delivering
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="error.main">
              {lowBatteryDronesCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Low Battery (&lt;25%)
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {lowBatteryDronesCount > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {lowBatteryDronesCount} drone(s) have low battery and cannot be used for delivery.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Drone Fleet" />
            <Tab label="Register New Drone" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          {loading ? (
            <Typography>Loading drones...</Typography>
          ) : (
            <DroneList 
              drones={drones} 
              onDroneUpdate={handleDroneUpdate}
            />
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <DroneForm onDroneRegistered={handleDroneRegistered} />
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default Dashboard;