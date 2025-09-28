package com.example.practicaldrones.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import javax.persistence.*;
import javax.validation.constraints.*;
import java.util.List;

@Entity
@Table(name = "drones")
public class Drone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    @NotBlank(message = "Serial number is required")
    @Size(max = 100, message = "Serial number must be at most 100 characters")
    private String serialNumber;

    @Enumerated(EnumType.STRING)
    @NotNull(message = "Model is required")
    private DroneModel model;

    @NotNull(message = "Weight limit is required")
    @DecimalMax(value = "500.0", message = "Weight limit cannot exceed 500g")
    @DecimalMin(value = "0.0", message = "Weight limit must be positive")
    private Double weightLimit;

    @NotNull(message = "Battery capacity is required")
    @Min(value = 0, message = "Battery capacity must be between 0 and 100")
    @Max(value = 100, message = "Battery capacity must be between 0 and 100")
    private Integer batteryCapacity;

    @Enumerated(EnumType.STRING)
    @NotNull(message = "State is required")
    private DroneState state;

    @OneToMany(mappedBy = "drone", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference
    private List<Medication> medications;

    public enum DroneModel {
        LIGHTWEIGHT(125.0),
        MIDDLEWEIGHT(250.0),
        CRUISERWEIGHT(375.0),
        HEAVYWEIGHT(500.0);

        private final Double maxWeight;

        DroneModel(Double maxWeight) {
            this.maxWeight = maxWeight;
        }

        public Double getMaxWeight() {
            return maxWeight;
        }
    }

    public enum DroneState {
        IDLE, LOADING, LOADED, DELIVERING, DELIVERED, RETURNING
    }

    // Default constructor
    public Drone() {}

    // Constructor with parameters
    public Drone(String serialNumber, DroneModel model, Double weightLimit, Integer batteryCapacity, DroneState state) {
        this.serialNumber = serialNumber;
        this.model = model;
        this.weightLimit = weightLimit;
        this.batteryCapacity = batteryCapacity;
        this.state = state;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSerialNumber() {
        return serialNumber;
    }

    public void setSerialNumber(String serialNumber) {
        this.serialNumber = serialNumber;
    }

    public DroneModel getModel() {
        return model;
    }

    public void setModel(DroneModel model) {
        this.model = model;
    }

    public Double getWeightLimit() {
        return weightLimit;
    }

    public void setWeightLimit(Double weightLimit) {
        this.weightLimit = weightLimit;
    }

    public Integer getBatteryCapacity() {
        return batteryCapacity;
    }

    public void setBatteryCapacity(Integer batteryCapacity) {
        this.batteryCapacity = batteryCapacity;
    }

    public DroneState getState() {
        return state;
    }

    public void setState(DroneState state) {
        this.state = state;
    }

    public List<Medication> getMedications() {
        return medications;
    }

    public void setMedications(List<Medication> medications) {
        this.medications = medications;
    }

    public Double getCurrentLoad() {
        if (medications == null) {
            return 0.0;
        }
        return medications.stream()
                .mapToDouble(Medication::getWeight)
                .sum();
    }

    public boolean canCarryWeight(Double weight) {
        return getCurrentLoad() + weight <= this.weightLimit;
    }
}