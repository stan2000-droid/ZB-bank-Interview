package com.example.practicaldrones.repository;

import com.example.practicaldrones.model.Drone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DroneRepository extends JpaRepository<Drone, Long> {

    Optional<Drone> findBySerialNumber(String serialNumber);

    @Query("SELECT d FROM Drone d WHERE d.state IN ('IDLE', 'LOADING') AND d.batteryCapacity >= 25")
    List<Drone> findAvailableDrones();

    @Query("SELECT d FROM Drone d WHERE d.batteryCapacity < 25")
    List<Drone> findDronesWithLowBattery();

    List<Drone> findByState(Drone.DroneState state);

    boolean existsBySerialNumber(String serialNumber);
}