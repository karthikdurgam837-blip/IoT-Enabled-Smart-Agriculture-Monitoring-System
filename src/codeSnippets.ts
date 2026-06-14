/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const ESP32_ARDUINO_CODE = `/**
 * IoT Smart Agriculture Node - ESP32 Firmware
 * ----------------------------------------------------
 * Monitors: Soil Moisture, Temperature, Humidity, Light, Water Level
 * Connectivity: Wi-Fi + MQTT (JSON payload)
 * Automation: Local active-low Relay for Water Pump
 *
 * Designed for: ESP32 + DHT22 + Capacitive Moisture Sensor + LDR + Ultrasonic Sensor + 5V Relay
 * Author: IoT Student & Mentor Team
 */

#include <WiFi.h>
#include <PubSubClient.h>
#include "DHT.h"
#include <ArduinoJson.h>

// --- PIN DEFINITIONS ---
#define DHTPIN          4      // GPIO 4 connected to DHT22 Data
#define DHTTYPE         DHT22  // DHT 22 (AM2302) sensor type
#define SOIL_PIN        34     // GPIO 34 (ADC1_CH6) connected to Moisture Sensor
#define LDR_PIN         35     // GPIO 35 (ADC1_CH7) connected to Light Sensor (Voltage Divider)
#define TRIG_PIN        12     // GPIO 12 connected to Ultrasonic Sensor Trigger
#define ECHO_PIN        14     // GPIO 14 connected to Ultrasonic Sensor Echo
#define RELAY_PIN       25     // GPIO 25 connected to Actuator Relay (Active Low)

// --- CALIBRATION THRESHOLDS ---
#define SOIL_WET        1200   // Analog reading on dry air (calibrate yourself)
#define SOIL_DRY        3200   // Analog reading in pure water/wet soil
#define SOIL_THRESHOLD  45     // Target Soil Moisture value below which pump starts (%)
#define WATER_EMPTY_CM  20     // Reservoir tank total depth in centimeters
#define WATER_FULL_CM   2      // Full tank offset

// --- WI-FI & MQTT CREDENTIALS ---
const char* WIFI_SSID  = "Your_WiFi_SSID";
const char* WIFI_PASS  = "Your_WiFi_Password";
const char* MQTT_HOST  = "broker.hivemq.com"; // Public hivemq broker for testing
const int   MQTT_PORT  = 1883;

// --- MQTT TOPICS ---
const char* TOPIC_TELEMETRY = "farm/node1/telemetry";
const char* TOPIC_STATUS    = "farm/node1/status";
const char* TOPIC_COMMAND   = "farm/node1/command";

// --- GLOBAL INSTANCES ---
DHT dht(DHTPIN, DHTTYPE);
WiFiClient wifiClient;
PubSubClient mqttClient(wifiClient);

unsigned long lastPublishTime = 0;
const unsigned long PUBLISH_INTERVAL = 10000; // 10 seconds between transmits

// --- SYSTEM INITIALIZE ---
void setup() {
  Serial.begin(115200);
  Serial.println("\\n--- Smart Farming Core Nodes Booting ---");

  // Input Output Pins configuration
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH); // Ensure Active Low relay is turned OFF (HIGH) on start

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  // Initialize sensors
  dht.begin();
  Serial.println("[Sensors] DHT22 Initialized.");

  // Spin up Wi-Fi
  setupWiFi();

  // Configure MQTT Server and Callbacks
  mqttClient.setServer(MQTT_HOST, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
}

// --- WI-FI CONNECTION ENGINE ---
void setupWiFi() {
  delay(10);
  Serial.printf("[WiFi] Attempting connection to SSID: %s\\n", WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.printf("\\n[WiFi] System Connected. IP Address: %s\\n", WiFi.localIP().toString().c_str());
}

// --- MQTT RECEIVE CALLBACK ---
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.printf("[MQTT] Command Message arrived on Topic: %s\\n", topic);
  
  String command = "";
  for (int i = 0; i < length; i++) {
    command += (char)payload[i];
  }
  command.trim();
  Serial.printf("[MQTT] Payload received: %s\\n", command.c_str());

  // Command Parser for Overriding local automation
  if (command.equalsIgnoreCase("PUMP_ON")) {
    digitalWrite(RELAY_PIN, LOW); // Active Low pump ON
    mqttClient.publish(TOPIC_STATUS, "{\\"pump\\":\\"ON\\",\\"mode\\":\\"remote_override\\"}");
    Serial.println("[Relay] Remote trigger: Pump activated (ON)");
  } 
  else if (command.equalsIgnoreCase("PUMP_OFF")) {
    digitalWrite(RELAY_PIN, HIGH); // Active Low pump OFF
    mqttClient.publish(TOPIC_STATUS, "{\\"pump\\":\\"OFF\\",\\"mode\\":\\"remote_override\\"}");
    Serial.println("[Relay] Remote trigger: Pump deactivated (OFF)");
  }
}

// --- RECONNECT BROKER ---
void reconnectMQTT() {
  while (!mqttClient.connected()) {
    Serial.println("[MQTT] Connecting to Broker...");
    // Create random Client ID
    String clientId = "FarmNode-" + String(random(0xffff), HEX);
    
    if (mqttClient.connect(clientId.c_str())) {
      Serial.println("[MQTT] Connected successfully.");
      mqttClient.publish(TOPIC_STATUS, "{\\"system\\":\\"online\\"}");
      mqttClient.subscribe(TOPIC_COMMAND);
      Serial.printf("[MQTT] Subscribed to topic: %s\\n", TOPIC_COMMAND);
    } else {
      Serial.printf("[MQTT] Connection failed, rc=%d. Retrying in 5 seconds...\\n", mqttClient.state());
      delay(5000);
    }
  }
}

// --- MEASURE RESERVOIR LEVEL (ULTRASONIC) ---
float getWaterLevelPercentage() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH);
  float distanceCm = duration * 0.0343 / 2.0;

  if (distanceCm > WATER_EMPTY_CM) return 0.0;
  if (distanceCm < WATER_FULL_CM) return 100.0;

  float percent = 100.0 * (1.0 - (distanceCm - WATER_FULL_CM) / (WATER_EMPTY_CM - WATER_FULL_CM));
  return constrain(percent, 0.0, 100.0);
}

// --- MAIN CONTROL LOOP ---
void loop() {
  if (!mqttClient.connected()) {
    reconnectMQTT();
  }
  mqttClient.loop();

  unsigned long now = millis();
  if (now - lastPublishTime > PUBLISH_INTERVAL) {
    lastPublishTime = now;

    // 1. Read Sensor variables
    float tempC = dht.readTemperature();
    float hum = dht.readHumidity();

    // Check if reading failed and exit early to try again.
    if (isnan(tempC) || isnan(hum)) {
      Serial.println("[Sensor Error] Failed to read from DHT22!");
      tempC = 0.0;
      hum = 0.0;
    }

    // Convert raw soil moisture analog to mapping (0% to 100%)
    int rawSoil = analogRead(SOIL_PIN);
    // SOIL_WET is low voltage (fully saturated), SOIL_DRY is high voltage (dry air)
    float soilMoisturePercent = map(rawSoil, SOIL_DRY, SOIL_WET, 0, 100);
    soilMoisturePercent = constrain(soilMoisturePercent, 0.0, 100.0);

    // Read light intensity (0 to 4095 range scaled down to percentage / lux approximation)
    int rawLight = analogRead(LDR_PIN);
    float lightPercent = map(rawLight, 4095, 0, 0, 100); // Inverse if standard low resistance is bright
    lightPercent = constrain(lightPercent, 0.0, 100.0);

    float waterLevel = getWaterLevelPercentage();

    // 2. Serial Diagnostics
    Serial.printf("\\n--- Local Farm node measurements ---\\n");
    Serial.printf("Temp: %.1f °C, Humidity: %.1f %%\\n", tempC, hum);
    Serial.printf("Soil Moisture: %.1f %% (Raw: %d)\\n", soilMoisturePercent, rawSoil);
    Serial.printf("Light level: %.1f %% (Raw: %d)\\n", lightPercent, rawLight);
    Serial.printf("Water Level: %.1f %%\\n", waterLevel);

    // 3. Automation engine & dry protective circuit
    bool pumpActive = false;
    if (waterLevel < 10.0) {
      // Critical dry run protection: prevent turning pump ON if water reservoir is empty
      digitalWrite(RELAY_PIN, HIGH);
      Serial.println("[Guard ALERT] Extreme Low Water Level inside reservoir! Pump suspended to avoid burning.");
    } 
    else if (soilMoisturePercent < SOIL_THRESHOLD) {
      digitalWrite(RELAY_PIN, LOW); // Trigger active-low relay ON
      pumpActive = true;
      Serial.println("[Automation Engine] Moisture below threshold. Relays triggered. Irrigation ON.");
    } 
    else {
      digitalWrite(RELAY_PIN, HIGH); // Active-low relay OFF
      pumpActive = false;
      Serial.println("[Automation Engine] Moisture index healthy. Irrigation OFF.");
    }

    // 4. Publish telemetry JSON payload
    StaticJsonDocument<256> doc;
    doc["tempC"] = tempC;
    doc["humidity"] = hum;
    doc["soil_moist"] = soilMoisturePercent;
    doc["lux"] = lightPercent;
    doc["water_lvl"] = waterLevel;
    doc["pump_status"] = pumpActive ? "ACTIVE" : "STANDBY";

    char jsonBuffer[256];
    serializeJson(doc, jsonBuffer);
    mqttClient.publish(TOPIC_TELEMETRY, jsonBuffer);
    Serial.printf("[MQTT Publish] Transmitting to global broker -> %s\\n", jsonBuffer);
  }
}
`;

export const PYTHON_SIMULATION_SCRIPT = `"""
IoT Smart Agriculture - Local Field Node Simulator
---------------------------------------------------------------
This standalone script runs on your PC to simulate real hardware 
sensors (Soil moisture, Temperature, Humidty, Light, Water Level).

Perfect for student presentation/proof, downloading local CSV, and IoT concept testing.
Generates: 'farm_sensor_log.csv'
"""

import time
import random
import csv
import os
from datetime import datetime

# Local Target Configurations
LOG_FILE = "farm_sensor_log.csv"
THRESHOLD_SOIL_PERCENT = 40.0   # Turn ON pump if soil moisture < 40%
CALIBRATION_EMPTY_RUN = 10.0   # Direct pump protection: disable pump if reservoir < 10%

def create_csv_header():
    """Build the database CSV file locally if it does not yet exist."""
    if not os.path.exists(LOG_FILE):
        with open(LOG_FILE, mode='w', newline='') as file:
            writer = csv.writer(file)
            writer.writerow(["Timestamp", "Temperature_C", "Humidity_Percent", "Soil_Moisture_Percent", "Solar_Intensity_Percent", "Water_Reservoir_Percent", "Pump_Relay_State"])
        print(f"[Database Init] Created record file: '{LOG_FILE}' successfully.")

def run_sensor_node():
    create_csv_header()
    
    # Initialize initial farm environment
    soil_current = 65.0       # Start moisture at 65% (Healthy wet)
    temp_current = 26.5       # °C
    humidity_current = 58.0   # %
    reservoir_level = 95.0    # Starts full of water
    pump_on = False

    print("="*60)
    print("      IoT SMART AGRICULTURE SYSTEM - SIMULATED FIELD ENGINE")
    print("="*60)
    print(f"Sampling frequency: 1 readings / 3 seconds. Outputs logged to '{LOG_FILE}'")
    print("Hold 'Ctrl+C' to safely terminate simulation node.\\n")

    try:
        while True:
            # 1. Simulate environmental drift or daily progression
            time_now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            
            # Ambient drift
            temp_current += random.uniform(-0.15, 0.20)
            temp_current = max(15.0, min(temp_current, 44.0)) # Limit physical realism boundaries
            
            humidity_current += random.uniform(-0.5, 0.5)
            humidity_current = max(20.0, min(humidity_current, 95.0))

            # Light variance based on natural solar conditions
            light_lux = 50.0 + (30.0 * random.uniform(-1, 1))
            light_lux = max(0.0, min(light_lux, 100.0))

            # 2. Simulate Soil Moisture drainage/drying factor + active irrigation response
            if pump_on:
                # Moisture recovers rapidly during active irrigation
                soil_current += random.uniform(4.5, 8.0)
                # Reservoir supply depletes
                reservoir_level -= random.uniform(2.5, 5.0)
            else:
                # Natural soil evaporation based on speed of temperature
                evaporation_factor = 0.05 * (temp_current / 20.0)
                soil_current -= random.uniform(0.1, 0.4) + evaporation_factor
            
            soil_current = max(10.0, min(soil_current, 95.0))
            reservoir_level = max(0.0, min(reservoir_level, 100.0))

            # 3. Microcontroller Logic Simulation
            pump_decision = "STANDBY (OFF)"
            
            # Dry run protection logic
            if reservoir_level < CALIBRATION_EMPTY_RUN:
                pump_on = False
                pump_decision = "GUARD STOP - RESERVOIR DELETED (EMPTY)"
            # Automatic threshold logic
            elif soil_current < THRESHOLD_SOIL_PERCENT:
                pump_on = True
                pump_decision = "IRRIGATING ACTIVE (ON)"
            elif soil_current >= 75.0:
                pump_on = False
                pump_decision = "STANDBY (SATIATED)"

            # 4. Local Serial Diagnostics Display
            print(f"[{time_now}] TELEMETRY STATE:")
            print(f"  🌡️ Temp: {temp_current:.2f} °C  💧 Humidity: {humidity_current:.1f}%")
            print(f"  🌱 Soil Moisture: {soil_current:.1f}% [Threshold: <{THRESHOLD_SOIL_PERCENT}%]")
            print(f"  ☀️ Ambient Light: {light_lux:.1f}%  🔔 Reservoir Level: {reservoir_level:.1f}%")
            print(f"  ⚡ Actuator Decision: {pump_decision}")
            print(f"--------------------------------------------------")

            # 5. Persistent Local Logging to CSV Database
            with open(LOG_FILE, mode='a', newline='') as file:
                writer = csv.writer(file)
                writer.writerow([
                    time_now,
                    round(temp_current, 2),
                    round(humidity_current, 1),
                    round(soil_current, 1),
                    round(light_lux, 1),
                    round(reservoir_level, 1),
                    "ON" if pump_on else "OFF"
                ])

            # Sample every 3 seconds
            time.sleep(3)

    except KeyboardInterrupt:
        print("\\n[Clean Terminate] Simulated microcontroller shut down cleanly.")

if __name__ == '__main__':
    run_sensor_node()
`;

export const FULL_HARDWARE_README = `# IoT-Enabled Smart Agriculture Monitoring System

A complete fields-to-cloud precision smart farming system built as an industrial-grade portfolio and academic thesis project.

## 🚀 Overview

This repository hosts a multi-sensor smart agriculture controller powered by an **ESP32 microcontroller** or a high-accuracy, lightweight **Python hardware emulator**. It registers crucial soil parameters and environment levels, aggregates telemetry in JSON messages, pushes them through **MQTT brokers**, and triggers active irrigation automatically using state protection.

---

## 🛠️ System Architecture

\`\`\`text
  +--------------------+      +-------------------------+      +---------------------------+
  |    Field Sensors   |      |  Controller (ESP32)     |      |    MQTT Broker Sub / Pub  |
  |  - Soil Moisture   | ---> |  - Pin Data Conversion  | ---> |  - Telemetry Payload (JSON)|
  |  - Temperature/Hum |      |  - Direct Relay Logic   |      |  - broker.hivemq.com      |
  |  - Light (LDR)     |      |  - Wi-Fi Station Engine |      +-------------+-------------+
  |  - Tank Ultrasonic |      +------------+------------+                    |
  +--------------------+                   |                                 v
                                           v                      +-------------------------+
                                  +--------+--------+             |     Farmer Cockpit     |
                                  | 5V Relay Switch |             |  - Gauges & Real-time   |
                                  | - Solenoid Pump |             |  - Dry run Guard Alert  |
                                  +-----------------+             +-------------------------+
\`\`\`

---

## 📋 Folder Directory Layout

\`\`\`text
IoT-Smart-Agriculture-Monitoring-System/
├── arduino_code/
│   └── esp32_firmware.ino       <-- Production standard C++ code
├── python_simulation/
│   └── main_sim.py              <-- Complete offline hardware simulator
├── dashboard/
│   └── node_red_config.json     <-- Pre-built UI layout import file
├── data/
│   └── farm_sensor_log.csv      <-- Local appended SQLite/CSV database file
├── requirements.txt             <-- Python environment requirements
└── README.md                    <-- Project comprehensive documentation
\`\`\`

---

## 🔧 Installation & Fast Run

### 1. Embedded Setup (ESP32 DevNode)
* Download **Arduino IDE 2.x**.
* Add the **ESP32 Board URL** in Preferences:
  \`https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_dev_index.json\`
* Install the following libraries via Library Manager:
  * \`PubSubClient\` by Nick O'Leary
  * \`DHT sensor library\` by Adafruit
  * \`ArduinoJson\` by Benoit Blanchon
* Open \`arduino_code/esp32_firmware.ino\`, update your Wi-Fi credentials, and upload to your ESP32 board!

### 2. Standalone Simulation Setup (Python Node)
If you don't possess the physical hardware sensors, run the simulated node locally on your computer:
\`\`\`bash
# Create/Activate environment
python3 -m venv venv
source venv/bin/activate

# Execute simulated microcontroller
python python_simulation/main_sim.py
\`\`\`

---

## ☀️ Portfolio Outcomes
Configure your dashboards to subscribe to HiveMQ broker to inspect real-time outputs from any browser or mobile terminal screen!
`;
