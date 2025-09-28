package com.example.practicaldrones.dto;

import javax.validation.constraints.*;

public class DroneRegistrationDto {

    @NotBlank(message = "Serial number is required")
    @Size(max = 100, message = "Serial number must be at most 100 characters")
    private String serialNumber;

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

    @NotNull(message = "State is required")
    private DroneState state;

    public enum DroneModel {
        LIGHTWEIGHT, MIDDLEWEIGHT, CRUISERWEIGHT, HEAVYWEIGHT
    }

    public enum DroneState {
        IDLE, LOADING, LOADED, DELIVERING, DELIVERED, RETURNING
    }

    // Getters and Setters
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
}