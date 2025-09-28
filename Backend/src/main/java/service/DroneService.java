package com.example.practicaldrones.service;

import com.example.practicaldrones.dto.DroneRegistrationDto;
import com.example.practicaldrones.model.Drone;
import com.example.practicaldrones.model.Medication;
import com.example.practicaldrones.repository.DroneRepository;
import com.example.practicaldrones.repository.MedicationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.persistence.EntityNotFoundException;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class DroneService {

    private static final Logger logger = LoggerFactory.getLogger(DroneService.class);

    @Autowired
    private DroneRepository droneRepository;

    @Autowired
    private MedicationRepository medicationRepository;

    @Autowired
    private StateTransitionValidator stateTransitionValidator;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    public Drone registerDrone(DroneRegistrationDto droneDto) {
        if (droneRepository.existsBySerialNumber(droneDto.getSerialNumber())) {
            throw new IllegalArgumentException("Drone with serial number " + droneDto.getSerialNumber() + " already exists");
        }

        Drone drone = new Drone();
        drone.setSerialNumber(droneDto.getSerialNumber());
        drone.setModel(Drone.DroneModel.valueOf(droneDto.getModel().name()));
        drone.setWeightLimit(droneDto.getWeightLimit());
        drone.setBatteryCapacity(droneDto.getBatteryCapacity());
        drone.setState(Drone.DroneState.valueOf(droneDto.getState().name()));

        return droneRepository.save(drone);
    }

    public Drone getDroneBySerialNumber(String serialNumber) {
        return droneRepository.findBySerialNumber(serialNumber)
                .orElseThrow(() -> new EntityNotFoundException("Drone not found with serial number: " + serialNumber));
    }

    public List<Drone> getAllDrones() {
        return droneRepository.findAll();
    }

    public List<Drone> getAvailableDrones() {
        return droneRepository.findAvailableDrones();
    }

    public Drone loadDrone(String serialNumber, List<Long> medicationIds) {
        Drone drone = getDroneBySerialNumber(serialNumber);

        // Validate drone can be loaded
        if (drone.getBatteryCapacity() < 25) {
            throw new IllegalStateException("Cannot load drone with battery level below 25%");
        }

        if (!stateTransitionValidator.canTransitionTo(drone.getState(), Drone.DroneState.LOADING)) {
            throw new IllegalStateException("Cannot load drone in current state: " + drone.getState());
        }

        // Get medications and validate weight
        List<Medication> medications = medicationRepository.findAllByIds(medicationIds);
        if (medications.size() != medicationIds.size()) {
            throw new IllegalArgumentException("Some medications not found");
        }

        Double totalWeight = medications.stream()
                .mapToDouble(Medication::getWeight)
                .sum();

        if (!drone.canCarryWeight(totalWeight)) {
            throw new IllegalArgumentException("Medications exceed drone weight limit");
        }

        // Load medications onto drone
        medications.forEach(medication -> medication.setDrone(drone));
        medicationRepository.saveAll(medications);

        drone.setState(Drone.DroneState.LOADED);
        return droneRepository.save(drone);
    }

    public List<String> getLoadedMedications(String serialNumber) {
        Drone drone = getDroneBySerialNumber(serialNumber);
        return medicationRepository.findByDroneSerialNumber(serialNumber)
                .stream()
                .map(Medication::getName)
                .collect(Collectors.toList());
    }

    public Integer getBatteryLevel(String serialNumber) {
        Drone drone = getDroneBySerialNumber(serialNumber);
        return drone.getBatteryCapacity();
    }

    @Scheduled(fixedRate = 60000) // Check every minute
    public void checkDroneBatteryLevels() {
        List<Drone> allDrones = droneRepository.findAll();
        for (Drone drone : allDrones) {
            String batteryInfo = String.format("Drone %s: %d%% battery", 
                    drone.getSerialNumber(), drone.getBatteryCapacity());
            
            kafkaTemplate.send("drone-battery-topic", batteryInfo);
            logger.info("Battery check - {}", batteryInfo);
        }
    }

    public void updateDroneState(String serialNumber, Drone.DroneState newState) {
        Drone drone = getDroneBySerialNumber(serialNumber);
        
        if (!stateTransitionValidator.canTransitionTo(drone.getState(), newState)) {
            throw new IllegalStateException("Invalid state transition from " + drone.getState() + " to " + newState);
        }
        
        drone.setState(newState);
        droneRepository.save(drone);
    }
}