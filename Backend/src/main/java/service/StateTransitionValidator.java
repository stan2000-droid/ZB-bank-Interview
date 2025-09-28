package com.example.practicaldrones.service;

import com.example.practicaldrones.model.Drone;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;

@Component
public class StateTransitionValidator {

    private final Map<Drone.DroneState, EnumSet<Drone.DroneState>> allowedTransitions;

    public StateTransitionValidator() {
        allowedTransitions = new EnumMap<>(Drone.DroneState.class);
        
        // Define valid state transitions
        allowedTransitions.put(Drone.DroneState.IDLE, EnumSet.of(Drone.DroneState.LOADING));
        allowedTransitions.put(Drone.DroneState.LOADING, EnumSet.of(Drone.DroneState.LOADED, Drone.DroneState.IDLE));
        allowedTransitions.put(Drone.DroneState.LOADED, EnumSet.of(Drone.DroneState.DELIVERING));
        allowedTransitions.put(Drone.DroneState.DELIVERING, EnumSet.of(Drone.DroneState.DELIVERED));
        allowedTransitions.put(Drone.DroneState.DELIVERED, EnumSet.of(Drone.DroneState.RETURNING));
        allowedTransitions.put(Drone.DroneState.RETURNING, EnumSet.of(Drone.DroneState.IDLE));
    }

    public boolean canTransitionTo(Drone.DroneState currentState, Drone.DroneState targetState) {
        if (currentState == null || targetState == null) {
            return false;
        }
        
        EnumSet<Drone.DroneState> validNextStates = allowedTransitions.get(currentState);
        return validNextStates != null && validNextStates.contains(targetState);
    }

    public EnumSet<Drone.DroneState> getValidNextStates(Drone.DroneState currentState) {
        return allowedTransitions.getOrDefault(currentState, EnumSet.noneOf(Drone.DroneState.class));
    }

    public boolean isValidStateTransition(Drone.DroneState from, Drone.DroneState to) {
        return canTransitionTo(from, to);
    }
}