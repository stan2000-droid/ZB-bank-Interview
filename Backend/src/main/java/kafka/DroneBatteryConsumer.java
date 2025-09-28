package com.example.practicaldrones.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class DroneBatteryConsumer {

    private static final Logger logger = LoggerFactory.getLogger(DroneBatteryConsumer.class);

    @KafkaListener(topics = "drone-battery-topic", groupId = "drone-battery-group")
    public void consumeBatteryUpdate(String batteryInfo) {
        logger.info("Received battery update: {}", batteryInfo);
        
        // Process battery update - could trigger alerts, logging, etc.
        if (batteryInfo.contains("battery")) {
            String[] parts = batteryInfo.split(":");
            if (parts.length > 1) {
                String batteryPart = parts[1].trim();
                String percentStr = batteryPart.replaceAll("[^0-9]", "");
                
                try {
                    int batteryLevel = Integer.parseInt(percentStr);
                    if (batteryLevel < 25) {
                        logger.warn("LOW BATTERY ALERT: {}", batteryInfo);
                        // Could send notifications, trigger maintenance, etc.
                    }
                } catch (NumberFormatException e) {
                    logger.error("Error parsing battery level from: {}", batteryInfo);
                }
            }
        }
    }

    @KafkaListener(topics = "drone-state-topic", groupId = "drone-state-group")
    public void consumeStateUpdate(String stateInfo) {
        logger.info("Received state update: {}", stateInfo);
        // Process state changes for monitoring and analytics
    }
}