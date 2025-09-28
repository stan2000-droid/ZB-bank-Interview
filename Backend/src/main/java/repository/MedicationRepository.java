package com.example.practicaldrones.repository;

import com.example.practicaldrones.model.Medication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicationRepository extends JpaRepository<Medication, Long> {

    List<Medication> findByDroneId(Long droneId);

    @Query("SELECT m FROM Medication m WHERE m.drone.serialNumber = :serialNumber")
    List<Medication> findByDroneSerialNumber(@Param("serialNumber") String serialNumber);

    List<Medication> findByDroneIsNull();

    boolean existsByCode(String code);

    @Query("SELECT m FROM Medication m WHERE m.id IN :medicationIds")
    List<Medication> findAllByIds(@Param("medicationIds") List<Long> medicationIds);
}