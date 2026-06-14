/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  Database, 
  HelpCircle, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  Pause, 
  Droplets, 
  Sun, 
  Thermometer, 
  TrendingUp, 
  FolderGit2, 
  BookOpen, 
  Maximize2, 
  RefreshCw, 
  Radio, 
  LogOut, 
  Terminal, 
  Sparkles,
  Github,
  Check,
  Copy,
  Info
} from 'lucide-react';
import { SensorData, SystemStatus, SerialLog, HistoricalReading } from './types';
import EduGuide from './components/EduGuide';
import FileStructureView from './components/FileStructureView';

export default function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<'simulation' | 'education' | 'code' | 'proof'>('simulation');

  // State: Virtual Sensors
  const [sensors, setSensors] = useState<SensorData>({
    soilMoisture: 38.0, 
    temperature: 28.5,
    humidity: 55.0,
    lightIntensity: 60.0,
    waterLevel: 85.0
  });

  // State: Physical Actuators & Connection Logs
  const [status, setStatus] = useState<SystemStatus>({
    wifiConnected: true,
    mqttConnected: true,
    pumpState: false,
    autoMode: true
  });

  // Thresholds config
  const [soilThreshold, setSoilThreshold] = useState<number>(40.0);

  // Buffer: Logs for Serial Terminal
  const [serialLogs, setSerialLogs] = useState<SerialLog[]>([
    { id: '1', time: '00:00:01', type: 'info', message: 'ESP32 Core Client Initializing Setup Boot...' },
    { id: '2', time: '00:00:02', type: 'success', message: 'Wi-Fi Module online. IP Assigned: 172.24.4.15' },
    { id: '3', time: '00:00:03', type: 'success', message: 'MQTT Broker client connected to "broker.hivemq.com:1883"' },
    { id: '4', time: '00:00:04', type: 'info', message: 'Sensors loaded. Double-threshold safety guard calibrated.' }
  ]);

  // Buffer: Historical Points for Live graph render (capped at last 15 ticks)
  const [history, setHistory] = useState<HistoricalReading[]>([]);

  // Local helper states
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [playSimulation, setPlaySimulation] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<'normal' | 'fast'>('normal');

  // Counter to control interval telemetry push (push telemetry log every 4 ticks)
  const tickCounter = useRef<number>(0);
  const serialEndRef = useRef<HTMLDivElement>(null);

  // 1. Initialize History with plausible starting data
  useEffect(() => {
    const initHistory: HistoricalReading[] = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const timePast = new Date(now.getTime() - i * 3000);
      const randomOffset = Math.sin(i * 0.5) * 5;
      initHistory.push({
        soilMoisture: Math.max(20, Math.min(95, 45 + randomOffset)),
        temperature: Math.max(10, Math.min(45, 27.5 + randomOffset * 0.2)),
        humidity: 60 + randomOffset * 0.4,
        lightIntensity: 50 + randomOffset * 0.8,
        waterLevel: Math.max(0, 95 - i * 0.5),
        timestamp: timePast.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        pumpState: false
      });
    }
    setHistory(initHistory);
  }, []);

  // 2. Helper log builder
  const addSerialLog = (type: 'info' | 'success' | 'warn' | 'error' | 'mqtt', message: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false });
    const newLog: SerialLog = {
      id: Math.random().toString(),
      time: timestamp,
      type,
      message
    };
    setSerialLogs(prev => {
      const updated = [...prev, newLog];
      return updated.slice(-40); // Cap at 40 outputs to protect DOM performance
    });
  };

  // Scroll to bottom of terminal when logs update
  useEffect(() => {
    if (serialEndRef.current) {
      serialEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [serialLogs]);

  // 3. Main microcontroller loop simulator tick (runs relative to 1000ms scheduler)
  useEffect(() => {
    if (!playSimulation) return;

    const intervalVal = simSpeed === 'normal' ? 1200 : 500;
    const ticker = setInterval(() => {
      setSensors((prev) => {
        // Natural environment fluctuation/drift factors
        let deltaMoist = 0;
        let deltaWater = 0;

        // If irrigation is active, recover moisture rapidly and consume tank water
        if (status.pumpState) {
          deltaMoist = simSpeed === 'normal' ? 5.2 : 11.5; // Gain 5.2 or 11.5 moisture %
          deltaWater = simSpeed === 'normal' ? -3.0 : -6.5; // Consume 3% water
        } else {
          // Normal evaporation drainage (Faster if temperature is boiling)
          const evaporationRatio = 0.08 * (prev.temperature / 24.5);
          deltaMoist = -evaporationRatio;
          // Slowly recover water level slightly (ambient condensation or ground recharge)
          deltaWater = -0.02;
        }

        const nextMoist = Math.max(5.0, Math.min(98.0, prev.soilMoisture + deltaMoist));
        const nextWater = Math.max(0.0, Math.min(100.0, prev.waterLevel + deltaWater));

        // Mild temperature and humidity fluctuation
        const randTemp = prev.temperature + (Math.random() * 0.4 - 0.2);
        const nextTemp = Math.max(8.0, Math.min(48.0, randTemp));

        const randHum = prev.humidity + (Math.random() * 0.8 - 0.4);
        const nextHum = Math.max(10.0, Math.min(95.0, randHum));

        const randLight = prev.lightIntensity + (Math.random() * 2.0 - 1.0);
        const nextLight = Math.max(0.0, Math.min(100.0, randLight));

        // Microcontroller rules evaluation
        let targetPumpState = status.pumpState;

        if (status.autoMode) {
          // If reservoir empty guard activates (< 10%) -> emergency shut off
          if (nextWater < 10.0) {
            if (status.pumpState) {
              targetPumpState = false;
              addSerialLog('error', `[GUARD EXECUTED] Water storage index (${nextWater.toFixed(1)}%) is critical! Discharged pump instantly to halt dry friction damage.`);
            }
          } 
          // If soil needs water and reservoir is healthy
          else if (nextMoist < soilThreshold) {
            if (!status.pumpState) {
              targetPumpState = true;
              addSerialLog('success', `[Edge Automation] Soil moisture (${nextMoist.toFixed(1)}%) < limit (${soilThreshold}%). Relays Switched LOW. Pump ON.`);
            }
          } 
          // If soil moisture has reached satiated levels (75%)
          else if (nextMoist >= 75.0) {
            if (status.pumpState) {
              targetPumpState = false;
              addSerialLog('info', `[Edge Automation] Soil moisture satisfies target ranges (${nextMoist.toFixed(1)}% >= 75.0%). Relays Switched HIGH. Pump STANDBY.`);
            }
          }
        }

        // Apply state change if there's any update
        if (targetPumpState !== status.pumpState) {
          setStatus(s => ({ ...s, pumpState: targetPumpState }));
        }

        // Append historical data frames for charts tracking
        setHistory(hist => {
          const frameTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const newFrame: HistoricalReading = {
            soilMoisture: Number(nextMoist.toFixed(1)),
            temperature: Number(nextTemp.toFixed(1)),
            humidity: Number(nextHum.toFixed(1)),
            lightIntensity: Number(nextLight.toFixed(1)),
            waterLevel: Number(nextWater.toFixed(1)),
            timestamp: frameTime,
            pumpState: targetPumpState
          };
          const updatedHist = [...hist, newFrame];
          return updatedHist.slice(-20); // Maintain last 20 ticks
        });

        // Publish Telemetry over simulated MQTT Broker logs periodically (every 4 ticks)
        tickCounter.current += 1;
        if (tickCounter.current >= 4) {
          tickCounter.current = 0;
          const jsonPayload = JSON.stringify({
            tempC: Number(nextTemp.toFixed(1)),
            humidity: Number(nextHum.toFixed(1)),
            soil_moist: Number(nextMoist.toFixed(1)),
            lux: Number(nextLight.toFixed(1)),
            water_lvl: Number(nextWater.toFixed(1)),
            pump_status: targetPumpState ? "ACTIVE" : "STANDBY"
          });
          addSerialLog('mqtt', `MQTT PUBLISH topic "farm/node1/telemetry" JSON: ${jsonPayload}`);
        }

        return {
          soilMoisture: Number(nextMoist.toFixed(1)),
          temperature: Number(nextTemp.toFixed(1)),
          humidity: Number(nextHum.toFixed(1)),
          lightIntensity: Number(nextLight.toFixed(1)),
          waterLevel: Number(nextWater.toFixed(1))
        };
      });
    }, intervalVal);

    return () => clearInterval(ticker);
  }, [playSimulation, simSpeed, status.pumpState, status.autoMode, soilThreshold]);

  // Handle Preset Button Triggers
  const applyPreset = (presetName: 'arid' | 'peak' | 'empty' | 'perfect') => {
    addSerialLog('info', `Loading hardware demo preset: [${presetName.toUpperCase()}]`);
    switch(presetName) {
      case 'arid':
        setSensors(prev => ({ ...prev, soilMoisture: 18.0, temperature: 34.0, humidity: 30.0, lightIntensity: 75.0 }));
        setStatus(s => ({ ...s, autoMode: true }));
        addSerialLog('warn', '[Alert Preset] Extremely dry parched desert soil loaded! Expect automation response if reservoir is safe.');
        break;
      case 'peak':
        setSensors(prev => ({ ...prev, soilMoisture: 45.0, temperature: 43.5, humidity: 22.0, lightIntensity: 98.0 }));
        addSerialLog('warn', '[Alert Preset] Intense midday solar peak applied: extreme ambient heat and high soil evaporation rate.');
        break;
      case 'empty':
        setSensors(prev => ({ ...prev, soilMoisture: 22.0, waterLevel: 4.5 }));
        addSerialLog('error', '[Alert Preset] Dry reservoir triggered! Automation safety locked out to protect the pump.');
        break;
      case 'perfect':
        setSensors(prev => ({ ...prev, soilMoisture: 68.0, temperature: 24.0, humidity: 62.0, lightIntensity: 50.0, waterLevel: 95.0 }));
        setStatus(s => ({ ...s, pumpState: false }));
        addSerialLog('success', '[Preset Safe] Target optimized microclimate loaded. All values healthy.');
        break;
    }
  };

  // Switch manual remote toggles
  const handleManualRelayTrigger = (turnOn: boolean) => {
    if (status.autoMode) {
      addSerialLog('warn', 'Rejected Remote Action: Switch to Cockpit Manual Mode first to command relational overrides!');
      return;
    }

    if (turnOn && sensors.waterLevel < 10.0) {
      addSerialLog('error', 'Rejected Remote Command: Water level too low! Manual relay lock engaged.');
      return;
    }

    setStatus(s => ({ ...s, pumpState: turnOn }));
    addSerialLog('success', `[Remote Command] Client issued direct PUMP_${turnOn ? 'ON' : 'OFF'}. Relays switched.`);
  };

  // Reset standard terminal logs buffer
  const handleClearTerminal = () => {
    setSerialLogs([
      { id: '1', time: new Date().toLocaleTimeString([], { hour12: false }), type: 'info', message: 'Serial system logs cleared by farmer cockpit interface.' }
    ]);
  };

  // Simulated Excel CSV Exporter helper
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Timestamp,Temperature_C,Humidity_Percent,Soil_Moisture_Percent,Light_Intensity_Percent,Water_Reservoir_Percent,Pump_Relay_State\n";
    
    history.forEach(row => {
      csvContent += `${row.timestamp},${row.temperature},${row.humidity},${row.soilMoisture},${row.lightIntensity},${row.waterLevel},${row.pumpState ? "ON" : "OFF"}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `soil_moisture_telemetry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addSerialLog('success', 'Successfully generated, assembled, and dispatched local telemetry log .CSV report!');
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Calculate coordinates for hand-made SVG Spark Line/Line charts
  const renderSVGLinePath = () => {
    if (history.length === 0) return "";
    const width = 600;
    const height = 150;
    const padding = 25;

    // Map history elements x, y paths
    const points = history.map((pt, idx) => {
      const x = padding + (idx * (width - 2 * padding)) / (history.length - 1);
      // soilMoisture: 0 - 100
      const y = height - padding - (pt.soilMoisture * (height - 2 * padding)) / 100;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  };

  const renderSVGWaterPath = () => {
    if (history.length === 0) return "";
    const width = 600;
    const height = 150;
    const padding = 25;

    const points = history.map((pt, idx) => {
      const x = padding + (idx * (width - 2 * padding)) / (history.length - 1);
      // waterLevel: 0 - 100
      const y = height - padding - (pt.waterLevel * (height - 2 * padding)) / 100;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased selection:bg-emerald-100 selection:text-emerald-990" id="main_wrapper">
      
      {/* 1. BRAND HEADER & STATUS BAR */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-30" id="app_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2 rounded-xl flex items-center justify-center shadow-xs">
              <Cpu className="w-5 h-5" id="header_cpu_icon" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Smart Agriculture IoT Platform
                <span className="text-[10px] font-bold bg-amber-500/10 text-amber-700 py-0.5 px-2 rounded-full uppercase tracking-wider block sm:inline-block">Academic Thesis Simulation</span>
              </h1>
              <p className="text-[10px] text-slate-500">Hardware emulator, real-time gauges, and complete ESP32 microcontroller design companion.</p>
            </div>
          </div>

          {/* Quick status dots */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 bg-slate-50 p-1.5 rounded-xl border border-slate-100" id="header_status_indicators">
            <div className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full block ${status.wifiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-[10px]">ESP32 Wi-Fi</span>
            </div>
            <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
              <span className={`w-2 h-2 rounded-full block ${status.mqttConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
              <span className="text-[10px]">MQTT Broker</span>
            </div>
            <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
              <span className={`w-2 h-2 rounded-full block ${status.pumpState ? 'bg-indigo-500 animate-pulse' : 'bg-slate-350'}`} />
              <span className="text-[10px]">Pump: <strong>{status.pumpState ? 'ACTIVE' : 'STANDBY'}</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* Persistent Danger / warning alert triggers */}
      {sensors.waterLevel < 10.0 && (
        <div className="bg-red-50 text-red-800 px-4 py-2 text-center text-xs border-b border-red-100 flex items-center justify-center gap-2" id="empty_reservoir_alert_bar">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>
            <strong>[Guard Lock Activated]</strong> Reservoir reservoir storage is critically low (<strong>{sensors.waterLevel.toFixed(1)}%</strong>)! Local ESP-32 automation has locked out pump actuators to avoid burning the motors.
          </span>
        </div>
      )}

      {/* 2. MAIN HUB INTERFACE */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6" id="dashboard_body">
        
        {/* VIEW SELECTOR SWITCH */}
        <div className="flex bg-white items-center justify-between p-2 rounded-2xl border border-slate-100 flex-wrap gap-2" id="view_tabs_toolbar">
          <div className="flex gap-1">
            {[
              { id: 'simulation', label: '1. Live Virtual Simulation', icon: Activity },
              { id: 'education', label: '2. Educational Theory Hub', icon: BookOpen },
              { id: 'code', label: '3. Full Project Files Code', icon: Database },
              { id: 'proof', label: '4. GitHub Proof Program', icon: FolderGit2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = currentView === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentView(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-slate-900 text-white shadow-sm' 
                      : 'text-slate-650 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                  id={`tab_nav_btn_${tab.id}`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                applyPreset('perfect');
                setStatus(s => ({ ...s, wifiConnected: true, mqttConnected: true }));
                addSerialLog('info', 'All board registers, connection points, and simulation metrics fully recalibrated.');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-105 hover:bg-slate-150 text-slate-700 hover:text-slate-900 border border-slate-205 rounded-xl text-xs font-semibold transition-all cursor-pointer"
              id="btn_reboot_esp"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Full Board Reboot</span>
            </button>
          </div>
        </div>

        {/* ==================== VIEW 1: SIMULATION COCKPIT & HARDWARE ==================== */}
        {currentView === 'simulation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="simulation_view_wrapper">
            
            {/* COLUMN LEFT: VIRTUAL FIELD TESTING BOARD & SLIDERS (lg:col-span-4) */}
            <div className="lg:col-span-4 space-y-6" id="simulation_sliders_column">
              
              {/* Virtual Control Board */}
              <div className="bg-white rounded-2xl p-5 border border-slate-150 shadow-xs space-y-5" id="hardware_sliders_box">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                    Interactive Sensor Laboratory
                  </h3>
                  <p className="text-[10.5px] text-slate-500 mt-0.5">Drag simulated indicators to test microcontroller routines in different climates.</p>
                </div>

                {/* SENSOR SLIDERS */}
                <div className="space-y-4" id="slider_inputs">
                  
                  {/* Moisture Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-700">
                        <Droplets className="w-3.5 h-3.5 text-blue-500" />
                        Soil Moisture Probe
                      </span>
                      <span className="bg-slate-100 font-bold px-2 py-0.5 rounded text-blue-600 font-mono">
                        {sensors.soilMoisture.toFixed(1)}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="98" 
                      step="0.5"
                      disabled={status.pumpState} // disable if irrigation is changing it
                      value={sensors.soilMoisture} 
                      onChange={(e) => setSensors(prev => ({ ...prev, soilMoisture: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-605"
                      id="soil_moisture_slider"
                    />
                    <div className="flex justify-between text-[9px] text-slate-400">
                      <span>Air Dry (~5%)</span>
                      <span className="text-emerald-500 font-bold">Threshold limit: &lt;{soilThreshold}%</span>
                      <span>Saturated (~95%)</span>
                    </div>
                  </div>

                  {/* Temperature Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-700">
                        <Thermometer className="w-3.5 h-3.5 text-red-500" />
                        Ambient Temperature (DHT22)
                      </span>
                      <span className="bg-slate-100 font-bold px-2 py-0.5 rounded text-red-600 font-mono">
                        {sensors.temperature.toFixed(1)}°C
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="-10" 
                      max="50" 
                      step="0.5"
                      value={sensors.temperature} 
                      onChange={(e) => setSensors(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-605"
                      id="temperature_slider"
                    />
                    <div className="flex justify-between text-[9px] text-slate-400">
                      <span>Freezing (-10°C)</span>
                      <span>Midday Peak (50°C)</span>
                    </div>
                  </div>

                  {/* Humidity Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-700">
                        <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                        Air Humidity (DHT22)
                      </span>
                      <span className="bg-slate-100 font-bold px-2 py-0.5 rounded text-indigo-600 font-mono">
                        {sensors.humidity.toFixed(1)}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="95" 
                      step="1"
                      value={sensors.humidity} 
                      onChange={(e) => setSensors(prev => ({ ...prev, humidity: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-505"
                      id="humidity_slider"
                    />
                  </div>

                  {/* Light Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-700">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        Light intensity (LDR)
                      </span>
                      <span className="bg-slate-100 font-bold px-2 py-0.5 rounded text-amber-600 font-mono">
                        {sensors.lightIntensity.toFixed(1)}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      step="1"
                      value={sensors.lightIntensity} 
                      onChange={(e) => setSensors(prev => ({ ...prev, lightIntensity: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-505"
                      id="light_intensity_slider"
                    />
                  </div>

                  {/* Reservoir tank float Level slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-700">
                        <Radio className="w-3.5 h-3.5 text-sky-500" />
                        Reservoir Storage Level
                      </span>
                      <span className={`font-bold px-2 py-0.5 rounded font-mono ${sensors.waterLevel < 15.0 ? 'bg-red-100 text-red-650 animate-pulse' : 'bg-slate-100 text-sky-600'}`}>
                        {sensors.waterLevel.toFixed(1)}%
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      step="1"
                      value={sensors.waterLevel} 
                      onChange={(e) => setSensors(prev => ({ ...prev, waterLevel: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-505"
                      id="water_level_slider"
                    />
                    <div className="flex justify-between text-[9px] text-slate-400">
                      <span className="text-red-500 font-bold">Empty Safety Guard: &lt;10%</span>
                      <span>Full Satiated (100%)</span>
                    </div>
                  </div>

                </div>

                {/* Automation Engine rules configurations */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Automation Adjusters</span>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600">Triggers Irrigation below:</span>
                      <span className="text-slate-900 font-bold font-mono">{soilThreshold}% Soil</span>
                    </div>
                    <input 
                      type="range" 
                      min="15" 
                      max="60" 
                      step="1"
                      value={soilThreshold} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setSoilThreshold(val);
                        addSerialLog('info', `Configured threshold limit updated over USB command to [${val}%]. Reboot skipped.`);
                      }}
                      className="w-full h-1 bg-slate-250 rounded-lg appearance-none cursor-pointer accent-slate-805"
                      id="soil_threshold_slider"
                    />
                  </div>
                </div>

                {/* CLIMATE SHIFT PRESETS */}
                <div className="pt-4 border-t border-slate-100 space-y-2.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Rapid Experiment climate Presets</span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <button 
                      onClick={() => applyPreset('arid')}
                      className="p-1 px-2.5 rounded-lg border border-red-200 text-red-700 bg-red-50/50 hover:bg-red-50 text-left transition-all cursor-pointer"
                      id="btn_preset_arid"
                    >
                      🌱 Drought crisis (Arid)
                    </button>
                    <button 
                      onClick={() => applyPreset('peak')}
                      className="p-1 px-2.5 rounded-lg border border-amber-200 text-amber-700 bg-amber-50/50 hover:bg-amber-50 text-left transition-all cursor-pointer"
                      id="btn_preset_peak"
                    >
                      ☀️ MID-DAY HEAT (44°C)
                    </button>
                    <button 
                      onClick={() => applyPreset('empty')}
                      className="p-1 px-2.5 rounded-lg border border-rose-200 text-rose-700 bg-rose-50/50 hover:bg-rose-50 text-left transition-all cursor-pointer"
                      id="btn_preset_empty"
                    >
                      ❌ Reservoir Empty Guard
                    </button>
                    <button 
                      onClick={() => applyPreset('perfect')}
                      className="p-1 px-2.5 rounded-lg border border-emerald-200 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50 text-left transition-all cursor-pointer"
                      id="btn_preset_perfect"
                    >
                      ✓ Optimal spring
                    </button>
                  </div>
                </div>

              </div>

              {/* Simulation Mode controllers */}
              <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-xs space-y-3" id="simulation_settings">
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide block">Real-Time Simulation Driver</span>
                
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPlaySimulation(!playSimulation)}
                      className={`p-2 rounded-xl text-white ${playSimulation ? 'bg-amber-600 hover:bg-amber-600' : 'bg-emerald-650 hover:bg-emerald-600'} cursor-pointer`}
                      title={playSimulation ? 'Pause Simulation' : 'Play / Start Simulation'}
                      id="btn_sim_play"
                    >
                      {playSimulation ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <div className="text-xs">
                      <strong className="block text-slate-800">{playSimulation ? 'Simulating' : 'Suspended'}</strong>
                      <span className="text-[10px] text-slate-400">Natural moisture decay</span>
                    </div>
                  </div>

                  <div className="flex rounded-lg bg-slate-100 p-1 text-[11px] font-semibold" id="sim_speed_picker">
                    <button
                      onClick={() => setSimSpeed('normal')}
                      className={`px-2.5 py-1 rounded transition-all cursor-pointer ${simSpeed === 'normal' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                      id="btn_sim_speed_normal"
                    >
                      1x (Slow)
                    </button>
                    <button
                      onClick={() => setSimSpeed('fast')}
                      className={`px-2.5 py-1 rounded transition-all cursor-pointer ${simSpeed === 'fast' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                      id="btn_sim_speed_fast"
                    >
                      10x Fast
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* COLUMN RIGHT: CLIENT DASHBOARD VIEWER (lg:col-span-8) */}
            <div className="lg:col-span-8 space-y-6" id="simulation_dashboard_column">
              
              {/* PRIMARY TELEMETRY GAUGES GRID */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="visual_gauges_grid">
                
                {/* 1. Moisture Gauge */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col justify-between" id="gauge_moisture">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Soil Moisture</span>
                    <Droplets className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="my-3">
                    <span className="text-3xl font-extrabold text-slate-900 font-mono">
                      {sensors.soilMoisture.toFixed(0)}%
                    </span>
                    <span className="text-[10px] block font-bold text-slate-400 mt-1 uppercase">
                      {sensors.soilMoisture < soilThreshold ? 'Parched (Dry)' : 'Optimal Wet'}
                    </span>
                  </div>
                  {/* CSS Progress Bar */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${sensors.soilMoisture}%` }}
                    />
                  </div>
                </div>

                {/* 2. Temperature Gauge */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col justify-between" id="gauge_temperature">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">temperature</span>
                    <Thermometer className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="my-3">
                    <span className="text-3xl font-extrabold text-slate-900 font-mono">
                      {sensors.temperature.toFixed(1)}°C
                    </span>
                    <span className="text-[10px] block font-bold text-slate-400 mt-1 uppercase">
                      {sensors.temperature > 35.0 ? 'HEATING DANGER' : 'HEALTY REGION'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    {/* Scale calculation around max 50°C */}
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${sensors.temperature > 35.0 ? 'bg-red-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.max(0, Math.min(100, ((sensors.temperature + 10) / 60) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* 3. Light Solar Gauge */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col justify-between" id="gauge_light">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Light Solar Lux</span>
                    <Sun className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="my-3">
                    <span className="text-3xl font-extrabold text-slate-900 font-mono">
                      {sensors.lightIntensity.toFixed(0)}%
                    </span>
                    <span className="text-[10px] block font-bold text-slate-400 mt-1 uppercase font-semibold">
                      {sensors.lightIntensity > 70 ? 'Sun Bake' : 'Twilight/Shade'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full transition-all duration-300"
                      style={{ width: `${sensors.lightIntensity}%` }}
                    />
                  </div>
                </div>

                {/* 4. Tank storage Level Float Gauge */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col justify-between" id="gauge_level">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Water Reservoir</span>
                    <Radio className="w-4 h-4 text-sky-500" />
                  </div>
                  <div className="my-3">
                    <span className={`text-3xl font-extrabold font-mono ${sensors.waterLevel < 15.0 ? 'text-red-600 font-bold' : 'text-slate-900'}`}>
                      {sensors.waterLevel.toFixed(0)}%
                    </span>
                    <span className="text-[10px] block font-bold text-slate-450 mt-1 uppercase">
                      {sensors.waterLevel < 15.0 ? 'REHEAT CORROSION RISK' : 'RESERVE OK'}
                    </span>
                  </div>
                  {/* Water tank volume effect */}
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${sensors.waterLevel < 15.0 ? 'bg-red-500' : 'bg-sky-505'}`}
                      style={{ width: `${sensors.waterLevel}%` }}
                    />
                  </div>
                </div>

              </div>

              {/* COCKPIT PANEL OVERRIDES & ACTIVE ACTUATORS GRAPHIC */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100" id="cockpit_actuator_controller">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4 flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Actuator Control Interface</h4>
                    <span className="text-[10.5px] text-slate-500 block leading-normal">Remote manual overrides or automation locks.</span>
                  </div>

                  <div className="flex bg-slate-150 p-1.5 rounded-xl border border-slate-200 text-xs font-semibold" id="auto_manual_picker">
                    <button
                      onClick={() => {
                        setStatus(s => ({ ...s, autoMode: true }));
                        addSerialLog('info', 'Switched mode framework to ESP-32 EDGE AUTOMATION. Auto rule thresholds are now active.');
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer ${status.autoMode ? 'bg-slate-90s bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
                      id="btn_mode_auto"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>Edge Auto Mode</span>
                    </button>
                    <button
                      onClick={() => {
                        setStatus(s => ({ ...s, autoMode: false }));
                        addSerialLog('warn', 'Switched mode to MANUAL REMOTE COCKPIT. Local thresholds suspended, awaiting manual commands.');
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg cursor-pointer ${!status.autoMode ? 'bg-slate-909 bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'}`}
                      id="btn_mode_manual"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Manual Cockpit</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  
                  {/* Switch trigger nodes */}
                  <div className="md:col-span-7 space-y-3">
                    <div className="text-xs">
                      <span className="font-bold text-slate-800 block">Current automation rule:</span>
                      <p className="text-[11.5px] text-slate-500 leading-normal">
                        "If capacitive moisture percentage falls below <strong>{soilThreshold}%</strong> AND the reservoir float level operates safely above <strong>10%</strong>, trigger 5V Relay Pin 25 ACTIVE (LOW) starting crop water pump irrigation."
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1" id="manual_switches_row">
                      <button
                        onClick={() => handleManualRelayTrigger(true)}
                        disabled={status.autoMode}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          status.pumpState 
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                            : status.autoMode 
                              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                        id="btn_pump_override_on"
                      >
                        ⚡ Force pump ON
                      </button>

                      <button
                        onClick={() => handleManualRelayTrigger(false)}
                        disabled={status.autoMode}
                        className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                          !status.pumpState 
                            ? 'bg-slate-100 text-slate-600 border-slate-200' 
                            : status.autoMode
                              ? 'bg-slate-100 text-slate-405 text-slate-400 border-slate-200 cursor-not-allowed'
                              : 'bg-red-100 text-red-800 border-red-300 hover:bg-red-50'
                        }`}
                        id="btn_pump_override_off"
                      >
                        ✗ Force pump OFF
                      </button>
                    </div>
                  </div>

                  {/* Visual Rotating Pump display module */}
                  <div className="md:col-span-5 border border-slate-105 p-4 rounded-2xl bg-slate-50/50 flex flex-col items-center justify-center h-full text-center min-h-[140px]" id="pump_animated_status_box">
                    <div className="relative mb-3">
                      <div className={`w-14 h-14 rounded-full bg-slate-200 flex items-center justify-center border-3 border-transparent ${status.pumpState ? 'border-indigo-500 animate-spin transition-all' : ''}`}>
                        <Cpu className={`w-7 h-7 ${status.pumpState ? 'text-indigo-600' : 'text-slate-400'}`} />
                      </div>
                      {status.pumpState && (
                        <span className="absolute -bottom-1 -right-1 bg-indigo-600 text-white rounded-full p-1 animate-bounce">
                          <Droplets className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div>
                      <span className={`text-xs font-bold uppercase tracking-wider block ${status.pumpState ? 'text-indigo-650' : 'text-slate-500'}`}>
                        {status.pumpState ? 'Irrigation pumping active' : 'Pump de-energized standby'}
                      </span>
                      <span className="text-[10px] text-slate-400 mt-1 block">Active-Low Relay Pin 25 state: <strong>{status.pumpState ? '0V (LOW)' : '3.3V (HIGH)'}</strong></span>
                    </div>
                  </div>

                </div>
              </div>

              {/* LIVE HISTORICAL PLOT CHART EXPORTS */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 space-y-4" id="live_graph_panel">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      Live Telemetry Historical Analysis
                    </h4>
                    <span className="text-[10.5px] text-slate-500 block leading-normal">Correlating Soil Moisture and Water tank consumption trends over time.</span>
                  </div>

                  <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 bg-slate-100 hover:bg-slate-150 rounded-xl border border-slate-200 transition-all cursor-pointer"
                    id="btn_export_csv_telemetry"
                  >
                    <Database className="w-3.5 h-3.5 text-slate-500" />
                    <span>Download farm_data.csv</span>
                  </button>
                </div>

                {/* Hand Crafted Responsive SVG LINE GRAPH */}
                <div className="border border-slate-150 bg-slate-50 rounded-xl p-4 min-h-[160px] relative overflow-hidden" id="chart_canvas">
                  
                  {history.length > 1 ? (
                    <div className="relative w-full h-[160px]">
                      <svg viewBox="0 0 600 150" className="w-full h-full" preserveAspectRatio="none">
                        {/* Shaded Area for moisture */}
                        <path
                          d={`${renderSVGLinePath()} L 575,125 L 25,125 Z`}
                          fill="url(#moistureGradient)"
                          opacity="0.1"
                        />
                        <path
                          d={`${renderSVGWaterPath()} L 575,125 L 25,125 Z`}
                          fill="url(#waterGradient)"
                          opacity="0.05"
                        />

                        {/* Grid Lines */}
                        <line x1="25" y1="25" x2="575" y2="25" stroke="#e2e8f0" strokeDasharray="3,3" />
                        <line x1="25" y1="75" x2="575" y2="75" stroke="#e2e8f0" strokeDasharray="3,3" />
                        <line x1="25" y1="125" x2="575" y2="125" stroke="#cbd5e1" strokeWidth="1" />

                        {/* Dynamic Dashed Threshold line */}
                        <line 
                          x1="25" 
                          y1={150 - 25 - (soilThreshold * (150 - 50)) / 100} 
                          x2="575" 
                          y2={150 - 25 - (soilThreshold * (150 - 50)) / 100} 
                          stroke="#ef4444" 
                          strokeWidth="1.5" 
                          strokeDasharray="4,4" 
                        />

                        {/* Moisture line plot */}
                        <path
                          d={renderSVGLinePath()}
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="2.5"
                        />

                        {/* Reservoir Water line plot */}
                        <path
                          d={renderSVGWaterPath()}
                          fill="none"
                          stroke="#06b6d4"
                          strokeWidth="2"
                          strokeDasharray="2,2"
                        />

                        {/* Gradients configurations definitions */}
                        <defs>
                          <linearGradient id="moistureGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#ffffff" />
                          </linearGradient>
                          <linearGradient id="waterGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#06b6d4" />
                            <stop offset="100%" stopColor="#ffffff" />
                          </linearGradient>
                        </defs>
                      </svg>

                      {/* Floating Indicator Labels */}
                      <div className="absolute top-2 left-3 flex gap-4 text-[9px] font-bold text-slate-500 uppercase tracking-wider bg-white/85 py-1 px-2 rounded border border-slate-100">
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-0.5 bg-blue-600 block" />
                          <span>🌱 Moisture curve</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-0.5 bg-cyan-550 border-t border-dashed border-cyan-500 block" />
                          <span>💧 Storage Reservoir</span>
                        </span>
                        <span className="flex items-center gap-1 text-red-650">
                          <span className="w-2.5 h-0.5 bg-red-500 border-t border-dashed border-red-500 block" />
                          <span>⚠️ Dry Target ({soilThreshold}%)</span>
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-xs text-slate-400">
                      Sampling frames running buffer, please stand by...
                    </div>
                  )}

                </div>

                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-1 px-1">
                  <span>Sampling: 1-second ticks</span>
                  <span className="text-right">Buffer tracking range: last 20 frames</span>
                </div>
              </div>

              {/* VIRTUAL TERMINAL SERIAL MONITOR LOGS (Capped at 40 rows) */}
              <div className="bg-slate-950 text-white rounded-2xl border border-slate-900 overflow-hidden flex flex-col" id="simulator_serial_terminal">
                
                {/* Header terminal controls bar */}
                <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-950" id="terminal_header">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono font-bold text-slate-300">ESP32 Virtual COM Serial Monitor (115200 Baud)</span>
                  </div>

                  <button
                    onClick={handleClearTerminal}
                    className="text-[10px] bg-slate-950 border border-slate-800 py-1 px-2 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                    id="btn_clear_terminal_logs"
                  >
                    Clear Outputs
                  </button>
                </div>

                {/* Console Logs display board */}
                <div className="p-4 font-mono text-[10.5px] space-y-1.5 h-56 overflow-y-auto leading-relaxed" id="terminal_console_stream">
                  {serialLogs.map((log) => {
                    let textClass = 'text-slate-300';
                    let flag = '[CORE]';

                    if (log.type === 'success') {
                      textClass = 'text-emerald-400 font-semibold';
                      flag = '[OK] ';
                    } else if (log.type === 'warn') {
                      textClass = 'text-amber-400 font-semibold';
                      flag = '[WARN]';
                    } else if (log.type === 'error') {
                      textClass = 'text-red-400 font-extrabold animate-pulse';
                      flag = '[ALERT]';
                    } else if (log.type === 'mqtt') {
                      textClass = 'text-sky-350';
                      flag = '[MQTT]';
                    }

                    return (
                      <div key={log.id} className={`${textClass} flex items-start gap-1`} id={`log_row_${log.id}`}>
                        <span className="text-slate-500 shrink-0 select-none">[{log.time}]</span>
                        <span className="text-emerald-500 font-semibold shrink-0 select-none">{flag}</span>
                        <span className="break-all">{log.message}</span>
                      </div>
                    );
                  })}
                  <div ref={serialEndRef} />
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== VIEW 2: PATHWAY THEORY HUB ==================== */}
        {currentView === 'education' && (
          <div className="h-full flex-1 min-h-0" id="education_view_inner">
            <EduGuide onCopyToken={copyToClipboard} copiedId={copiedId} />
          </div>
        )}

        {/* ==================== VIEW 3: GITHUB REPOSITORY CODE EXPLORER ==================== */}
        {currentView === 'code' && (
          <div className="h-full flex-1 min-h-0" id="code_view_inner">
            <FileStructureView onCopyToken={copyToClipboard} copiedId={copiedId} />
          </div>
        )}

        {/* ==================== VIEW 4: GITHUB PROOF PROGRAM STEPS ==================== */}
        {currentView === 'proof' && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6" id="proof_view_inner">
            <div className="border-l-4 border-slate-900 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Academic Portfolio & Proof Building Guidelines</h3>
              <p className="text-xs text-slate-500 mt-1">Succeed in your curriculum presentation and make this IoT project standout on GitHub.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="proof_two_columns">
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="p-1 rounded bg-slate-900 text-white text-[10px] font-bold">STEPS</span>
                  How to Build Real Proof-of-Work
                </h4>

                <div className="space-y-3 font-medium text-xs text-slate-600 leading-relaxed" id="step_checklist_proof">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-900 text-[12px] block">1. Clean Git Commits Pipeline</span>
                    <p className="text-[11px] text-slate-500">
                      Do not push everything in one big commit! Push phase-wise over multiple days. Commit messages should look professional:
                      <code className="block mt-1 font-mono text-[9.5px] p-1 bg-slate-950 text-emerald-400 rounded">git commit -m "feat(esp32): add capacitive moisture ADC mapping rules"</code>
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-900 text-[12px] block">2. Complete Captured Screenshots Plan</span>
                    <p className="text-[11px] text-slate-500">
                      To secure outstanding marks, provide visual proofs. Create an <code className="font-mono bg-slate-200 py-0.5 px-1 rounded">/images</code> folder and upload:
                    </p>
                    <ul className="list-disc pl-4 mt-1 space-y-1 text-[11.5px] text-slate-600">
                      <li>Microcontroller wiring schematic board pins close-ups.</li>
                      <li>Virtual simulation screenshots showing dry dirt automated pumping reactions.</li>
                      <li>Telemetry line curves on the broker dashboard cockpit.</li>
                      <li>The logged persistent CSV database file on excel sheets.</li>
                    </ul>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <span className="font-bold text-slate-900 text-[12px] block">3. Keep API Credentials Private</span>
                    <p className="text-[11px] text-slate-500">
                      Never push Blynk tokens or your Wi-Fi password! Fill private elements inside <code className="font-mono bg-slate-200 py-0.5 px-0.5 rounded">.env</code> on your local computer, and add <code className="font-mono bg-slate-200 py-0.5 px-0.5 rounded">.env</code> inside your <code className="font-mono bg-slate-200 py-0.5 px-0.5 rounded">.gitignore</code> file before commit pipelines.
                    </p>
                  </div>
                </div>
              </div>

              {/* Day by Day schedule planner */}
              <div className="space-y-4 border-t md:border-t-0 md:border-l border-slate-150 md:pl-6 pt-6 md:pt-0">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="p-1 rounded bg-emerald-600 text-white text-[10px] font-bold">6-DAY</span>
                  The Day-by-Day Implementation Planner
                </h4>

                <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1" id="days_plan_list">
                  {[
                    { day: "Day 1", title: "Architecture & Pin mapping", commit: "docs(arch): outline pins logic and components list", action: "Determine option (A, B, C) and sketch pin connections." },
                    { day: "Day 2", title: "Virtual schematic building", commit: "design(schem): assemble breadboard layout visual", action: "Simulate circuits using Wokwi / Tinkercad and wire common grounds." },
                    { day: "Day 3", title: "Microcontroller ADC Mapping", commit: "feat(esp32): draft capacitive calibration voltage filters", action: "Write basic analog map constraints and run serial print logs." },
                    { day: "Day 4", title: "Safety Relay Control Rules", commit: "feat(safety): lockout relays on low tank float echo", action: "Test water-deficient safety guards in microcode rules." },
                    { day: "Day 5", title: "JSON Broker Connectivity", commit: "feat(mqtt): serialize sensor floats to MQTT hivemq broker", action: "Stream JSON formatted payloads over Wi-Fi and subscribe commands." },
                    { day: "Day 6", title: "Docs and Repository uploads", commit: "docs(readme): compose setup instructions and logs", action: "Write standard README, exports csv sheets, publish and upload." }
                  ].map((p, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3" id={`day_plan_row_${idx}`}>
                      <span className="bg-emerald-100 hover:bg-emerald-200 text-emerald-805 font-extrabold text-[10.5px] p-1.5 rounded-lg shrink-0 w-12 text-center">
                        {p.day}
                      </span>
                      <div className="text-xs space-y-0.5 leading-normal">
                        <strong className="block text-slate-800">{p.title}</strong>
                        <p className="text-slate-500">{p.action}</p>
                        <span className="text-[10px] font-mono text-slate-400 block pt-0.5 italic">Commit: "{p.commit}"</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50 flex flex-wrap gap-4 items-center justify-between" id="git_tag_meta">
              <div className="flex items-center gap-2">
                <Github className="w-5 h-5 text-emerald-800" />
                <div>
                  <span className="text-xs font-bold text-emerald-900 block">Recommended GitHub Repo Parameters</span>
                  <p className="text-[10.5px] text-emerald-650 mt-0.2">Use these fields to optimize search visibility for tech headhunters looking for IoT developers.</p>
                </div>
              </div>
              <div className="text-xs bg-white py-2 px-3 border border-emerald-105 rounded-xl space-y-1">
                <div><strong>Standard Name:</strong> <code className="font-mono bg-slate-100 p-0.5 rounded text-[10.5px]">IoT-Smart-Agriculture-Monitoring-System</code></div>
                <div><strong>Best tags:</strong> <span className="font-mono text-[9.5px] text-slate-500">#iot-project #esp32 #precision-farming #smart-irrigation #embedded-systems #mqtt</span></div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* 3. FOOTER */}
      <footer className="bg-white border-t border-slate-150 py-5 mt-auto" id="app_footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 space-y-2">
          <p>
            Developed as an Interactive Smart Agriculture Lab Companion for IoT, Embedded Systems, and Agritech Students.
          </p>
          <p className="text-[10px] text-slate-400">
            © 2026 Smart Cultivation Systems. All rights, simulation code-bases, firmware models, and guides open sourced for academic research.
          </p>
        </div>
      </footer>

    </div>
  );
}
