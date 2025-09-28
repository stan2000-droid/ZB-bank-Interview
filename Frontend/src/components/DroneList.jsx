import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  Collapse,
  Button,
  Alert,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Battery1Bar,
  Battery2Bar,
  Battery3Bar,
  Battery4Bar,
  Battery5Bar,
  Battery6Bar,
  BatteryAlert,
  FlightTakeoff,
} from '@mui/icons-material';
import { droneApi } from '../api/droneApi';

const DroneList = ({ drones, onDroneUpdate }) => {
  const [expandedDrone, setExpandedDrone] = useState(null);
  const [loadedMedications, setLoadedMedications] = useState({});
  const [loading, setLoading] = useState(false);

  const getBatteryIcon = (batteryLevel) => {
    if (batteryLevel < 15) return <BatteryAlert color="error" />;
    if (batteryLevel < 25) return <Battery1Bar color="warning" />;
    if (batteryLevel < 40) return <Battery2Bar color="warning" />;
    if (batteryLevel < 55) return <Battery3Bar color="primary" />;
    if (batteryLevel < 70) return <Battery4Bar color="primary" />;
    if (batteryLevel < 85) return <Battery5Bar color="success" />;
    return <Battery6Bar color="success" />;
  };

  const getBatteryColor = (batteryLevel) => {
    if (batteryLevel < 25) return 'error';
    if (batteryLevel < 50) return 'warning';
    return 'success';
  };

  const getStateColor = (state) => {
    const stateColors = {
      IDLE: 'default',
      LOADING: 'info',
      LOADED: 'primary',
      DELIVERING: 'warning',
      DELIVERED: 'success',
      RETURNING: 'secondary',
    };
    return stateColors[state] || 'default';
  };

  const handleExpandClick = async (drone) => {
    if (expandedDrone === drone.id) {
      setExpandedDrone(null);
      return;
    }

    setExpandedDrone(drone.id);

    // Load medications for this drone if not already loaded
    if (!loadedMedications[drone.id]) {
      try {
        setLoading(true);
        const medications = await droneApi.getLoadedMedications(drone.serialNumber);
        setLoadedMedications(prev => ({
          ...prev,
          [drone.id]: medications,
        }));
      } catch (error) {
        console.error('Error loading medications:', error);
        setLoadedMedications(prev => ({
          ...prev,
          [drone.id]: [],
        }));
      } finally {
        setLoading(false);
      }
    }
  };

  const handleRefreshBattery = async (drone) => {
    try {
      const batteryLevel = await droneApi.getBatteryLevel(drone.serialNumber);
      if (onDroneUpdate) {
        onDroneUpdate({ ...drone, batteryCapacity: batteryLevel });
      }
    } catch (error) {
      console.error('Error refreshing battery:', error);
    }
  };

  if (!drones || drones.length === 0) {
    return (
      <Alert severity="info">
        No drones registered yet. Register a new drone to get started.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Drone Fleet ({drones.length})
      </Typography>
      
      <Grid container spacing={3}>
        {drones.map((drone) => (
          <Grid item xs={12} md={6} lg={4} key={drone.id}>
            <Card 
              variant="outlined"
              sx={{ 
                height: '100%',
                border: drone.batteryCapacity < 25 ? '2px solid #f44336' : '1px solid #e0e0e0'
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" component="h3">
                    {drone.serialNumber}
                  </Typography>
                  <Chip 
                    label={drone.state} 
                    color={getStateColor(drone.state)}
                    size="small"
                  />
                </Box>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Model: {drone.model}
                </Typography>

                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Weight Limit: {drone.weightLimit}g
                </Typography>

                <Box display="flex" alignItems="center" mb={2}>
                  <Box display="flex" alignItems="center" flex={1}>
                    {getBatteryIcon(drone.batteryCapacity)}
                    <Box ml={1} flex={1}>
                      <LinearProgress
                        variant="determinate"
                        value={drone.batteryCapacity}
                        color={getBatteryColor(drone.batteryCapacity)}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                    <Typography variant="body2" ml={1}>
                      {drone.batteryCapacity}%
                    </Typography>
                  </Box>
                  <Tooltip title="Refresh Battery">
                    <IconButton 
                      size="small" 
                      onClick={() => handleRefreshBattery(drone)}
                      sx={{ ml: 1 }}
                    >
                      <FlightTakeoff />
                    </IconButton>
                  </Tooltip>
                </Box>

                {drone.batteryCapacity < 25 && (
                  <Alert severity="warning" size="small" sx={{ mb: 2 }}>
                    Low battery! Cannot be loaded for delivery.
                  </Alert>
                )}

                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => handleExpandClick(drone)}
                  endIcon={expandedDrone === drone.id ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  size="small"
                >
                  {expandedDrone === drone.id ? 'Hide Details' : 'Show Details'}
                </Button>

                <Collapse in={expandedDrone === drone.id} timeout="auto" unmountOnExit>
                  <Box mt={2}>
                    <Typography variant="subtitle2" gutterBottom>
                      Loaded Medications:
                    </Typography>
                    
                    {loading ? (
                      <LinearProgress />
                    ) : loadedMedications[drone.id] && loadedMedications[drone.id].length > 0 ? (
                      <List dense>
                        {loadedMedications[drone.id].map((medication, index) => (
                          <ListItem key={index} sx={{ pl: 0 }}>
                            <ListItemText 
                              primary={medication}
                              primaryTypographyProps={{ variant: 'body2' }}
                            />
                          </ListItem>
                        ))}
                      </List>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No medications loaded
                      </Typography>
                    )}

                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      Current Load: {drone.currentLoad || 0}g / {drone.weightLimit}g
                    </Typography>
                    
                    <LinearProgress
                      variant="determinate"
                      value={(drone.currentLoad || 0) / drone.weightLimit * 100}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default DroneList;