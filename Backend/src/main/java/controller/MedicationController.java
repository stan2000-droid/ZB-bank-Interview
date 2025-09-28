package com.example.practicaldrones.controller;

import com.example.practicaldrones.model.Medication;
import com.example.practicaldrones.repository.MedicationRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/medications")
@Tag(name = "Medication Controller", description = "Operations related to medication management")
public class MedicationController {

    @Autowired
    private MedicationRepository medicationRepository;

    @PostMapping
    @Operation(summary = "Add a new medication")
    public ResponseEntity<Medication> addMedication(@Valid @RequestBody Medication medication) {
        Medication savedMedication = medicationRepository.save(medication);
        return ResponseEntity.ok(savedMedication);
    }

    @GetMapping
    @Operation(summary = "Get all medications")
    public ResponseEntity<List<Medication>> getAllMedications() {
        List<Medication> medications = medicationRepository.findAll();
        return ResponseEntity.ok(medications);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get medication by ID")
    public ResponseEntity<Medication> getMedicationById(@PathVariable Long id) {
        return medicationRepository.findById(id)
                .map(medication -> ResponseEntity.ok(medication))
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete medication by ID")
    public ResponseEntity<Void> deleteMedication(@PathVariable Long id) {
        if (medicationRepository.existsById(id)) {
            medicationRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}