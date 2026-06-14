/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SensorData {
  soilMoisture: number; // percentage 0 - 100%
  temperature: number;   // °C
  humidity: number;      // %
  lightIntensity: number;// Lux or percentage
  waterLevel: number;    // % or liters
}

export interface SystemStatus {
  wifiConnected: boolean;
  mqttConnected: boolean;
  pumpState: boolean; // true = ON (Relay Low), false = OFF (Relay High)
  autoMode: boolean; // true = rule-based automation, false = manual cockpit control
}

export interface SerialLog {
  id: string;
  time: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'mqtt';
  message: string;
}

export interface HistoricalReading extends SensorData {
  timestamp: string; // HH:mm:ss
  pumpState: boolean;
}

export interface TechStackOption {
  key: string;
  level: string;
  title: string;
  mcu: string;
  sensors: string[];
  communication: string;
  cloud: string;
  pros: string[];
  cons: string[];
  targetAudience: string;
}

export interface InterviewQuestion {
  id: number;
  question: string;
  hrAnswer: string;
  techAnswer: string;
  keywords: string[];
}
