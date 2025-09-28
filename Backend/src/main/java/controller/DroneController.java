package com.example.practicaldrones.controller;

import com.example.practicaldrones.dto.DroneRegistrationDto;
import com.example.practicaldrones.model.Drone;
import com.example.practicaldrones.service.DroneService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/drones")
@Tag(name = "Drone Controller", description = "Operations related to drone management")
public class DroneController {

    @Autowired
    private DroneService droneService;

    @PostMapping("/register")
    @Operation(summary = "Register a new drone")
    public ResponseEntity<Drone> registerDrone(@Valid @RequestBody DroneRegistrationDto droneDto) {
        Drone drone = droneService.registerDrone(droneDto);
        return ResponseEntity.ok(drone);
    }

    @GetMapping("/{serialNumber}")
    @Operation(summary = "Get drone by serial number")
    public ResponseEntity<Drone> getDrone(@PathVariable String serialNumber) {
        Drone drone = droneService.getDroneBySerialNumber(serialNumber);
        return ResponseEntity.ok(drone);
    }

    @GetMapping
    @Operation(summary = "Get all drones")
    public ResponseEntity<List<Drone>> getAllDrones() {
        List<Drone> drones = droneService.getAllDrones();
        return ResponseEntity.ok(drones);
    }

    @GetMapping("/available")
    @Operation(summary = "Get available drones for loading")
    public ResponseEntity<List<Drone>> getAvailableDrones() {
        List<Drone> availableDrones = droneService.getAvailableDrones();
        return ResponseEntity.ok(availableDrones);
    }

    @PostMapping("/{serialNumber}/load")
    @Operation(summary = "Load medications onto a drone")
    public ResponseEntity<Drone> loadDrone(@PathVariable String serialNumber, @RequestBody List<Long> medicationIds) {
        Drone drone = droneService.loadDrone(serialNumber, medicationIds);
        return ResponseEntity.ok(drone);
    }

    @GetMapping("/{serialNumber}/medications")
    @Operation(summary = "Get loaded medications for a drone")
    public ResponseEntity<List<String>> getLoadedMedications(@PathVariable String serialNumber) {
        List<String> medications = droneService.getLoadedMedications(serialNumber);
        return ResponseEntity.ok(medications);
    }

    @GetMapping("/{serialNumber}/battery")
    @Operation(summary = "Get battery level of a drone")
    public ResponseEntity<Integer> getBatteryLevel(@PathVariable String serialNumber) {
        Integer batteryLevel = droneService.getBatteryLevel(serialNumber);
        return ResponseEntity.ok(batteryLevel);
    }
}