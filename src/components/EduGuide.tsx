/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Cpu, 
  HelpCircle, 
  CheckCircle2, 
  BookOpen, 
  Workflow, 
  Info, 
  Compass, 
  Wrench,
  AlertTriangle,
  Flame,
  Battery,
  AlertCircle,
  Lightbulb,
  CornerDownRight
} from 'lucide-react';
import { TechStackOption, InterviewQuestion } from '../types';

interface EduGuideProps {
  onCopyToken: (text: string, id: string) => void;
  copiedId: string | null;
}

export const TECH_OPTIONS: TechStackOption[] = [
  {
    key: 'easy',
    level: 'Option A: Easy / Prototype',
    title: 'Arduino UNO (Local Sim)',
    mcu: 'Arduino UNO (8-bit AVR)',
    sensors: ['DHT11 Temperature & Humidity Sensor', 'Resistive Soil Moisture Probe', 'LDR Light Sensor', 'Simple Dip/Water Level float switch'],
    communication: 'Direct Serial Communication (UART) over USB cable',
    cloud: 'None (Local PC logging using Excel, Serial Monitor, or Python terminal)',
    pros: [
      'Extremely beginner-friendly and affordable',
      'No complex Wi-Fi or router connection issues',
      'Requires very minimal coding libraries to load'
    ],
    cons: [
      'No cloud remote database access or mobile cockpit',
      'Resistive soil probes degrade/rust rapidly in damp soil',
      'Limited power-saving sleeping state features'
    ],
    targetAudience: 'Students wanting a baseline, quick local project to pass immediate requirements.'
  },
  {
    key: 'intermediate',
    level: 'Option B: Recommended / Intermediate',
    title: 'ESP32 Wi-Fi Smart Node',
    mcu: 'NodeMCU ESP32 (32-bit Dual-Core, Integrated Wi-Fi/BLE)',
    sensors: ['DHT22 Digital Sensor (High accuracy)', 'Capacitive Soil Moisture Probe v1.2', 'LDR Analog Voltage Divider', 'Ultrasonic HC-SR04 Tank Sensor'],
    communication: 'MQTT Telemetry Streams over local Wi-Fi router (TCP port 1883)',
    cloud: 'Blynk IoT Platform / ThingSpeak Cloud / Node-RED Gateway',
    pros: [
      'Real remote dashboards & instant push alerts on phone',
      'Capacitive soil sensors do not corrode because metallic traces are sealed inside plastic layers',
      'Extravagant system integration with public free cloud brokers'
    ],
    cons: [
      'Requires basic knowledge of IP addresses, SSID creds, and network latency',
      'Needs 3.3V power rails instead of standard 5.0V (requires cautious pin config)'
    ],
    targetAudience: 'IoT students aiming to create high-potential portfolios or course presentation benchmarks.'
  },
  {
    key: 'advanced',
    level: 'Option C: Advanced / Professional',
    title: 'Industrial LoRaWAN Gateway Stacks',
    mcu: 'ESP32 S3 or STM32WL (Built-in Sub-GHz transceiver RF)',
    sensors: ['Modbus RS485 Ground Probe (N-P-K nutrient sensor)', 'SHT30 Sealed Soil Temp/Hum probe', 'BH1750 Digital Lux Sensor', 'Laser Liquid Time-of-Flight sensor'],
    communication: 'LoRaWAN Long Range Sub-1GHz to local LoRa Gateway (ChirpStack)',
    cloud: 'AWS IoT Core / Azure FarmBeats / InfluxDB + Custom Grafana Cluster',
    pros: [
      'Transmittable across distances up to 10 kilometers',
      'Runs on ultra-low power batteries for up to 5 consecutive years',
      'N-P-K nutrients sensor measures Nitrogen, Phosphorus, and Potassium in soil'
    ],
    cons: [
      'Requires expensive physical Gateway units',
      'Highly complex payloads requiring low-level byte compression'
    ],
    targetAudience: 'Postgraduate researchers, agritech startup founders, and enterprise scale farms.'
  }
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 1,
    question: "Explain your IoT-Enabled Smart Agriculture Monitoring System project.",
    hrAnswer: "A classic icebreaker! The HR interviewer wants to see if you can describe a complex, multi-tiered project in simple, commercially relevant English. Talk about the value, the technologies utilized, and why your implementation directly contributes to modern precision farming metrics, showing both technical ambition and a focus on solving issues.",
    techAnswer: "I engineered a smart agriculture system modeled around an ESP32 microcontroller. The local node samples critical indices (Capacitive Soil Moisture, Ambient Temp/Humidity using DHT22, Light intensity via an LDR voltage divider, and Reservoir volume via Ultrasonic echo ranges). These attributes are mapped, verified against dry boundaries and anti-dry-run security constraints, and packed as JSON blocks. The payload is piped to HiveMQ's MQTT broker client. A responsive dashboard translates standard topics to UI components (charts/gauges) and enables remote operations.",
    keywords: ["ESP32", "MQTT", "JSON", "DHT22", "Capacitive Soil", "Ultrasonic", "Relay Log"]
  },
  {
    id: 2,
    question: "What specific problems does this smart precision farming system solve in modern agriculture?",
    hrAnswer: "They want to verify if your technical skills solve real human/business pain or if you are just writing code for the sake of it. Emphasize yield survival rate, manual labor reduction, and optimal water preservation.",
    techAnswer: "It directly targets two major structural failure modes in farming: water over-irrigation and labor-heavy crop degradation. By applying localized sensor measurements, irrigation pumps operate only when needed, reducing water volume wastes by up to 30%. It protects pumps from running dry through auto-shutoff logic when water levels are low, and replaces arbitrary manual timers with state-based automation.",
    keywords: ["water waste", "automatic irrigation", "pump protection", "precision farming", "resource efficiency"]
  },
  {
    id: 3,
    question: "Why did you choose a capacitive soil moisture sensor instead of cheaper resistive sensor probes?",
    hrAnswer: "This displays your engineering foresight regarding durability, long-term costs, and hardware lifespan.",
    techAnswer: "Cheaper resistive probes expose metal electrodes directly to the wet soil, creating electrochemical electrolysis every time a measurement voltage is passed. This degrades the metal probe within weeks, leading to skewed calibration and high replacement costs. Capacitive sensors are printed under protective plastic solder-masks and use an oscillator circuit to correlate changes in electrical capacitance with soil dielectric constants, ensuring years of hardware life with no structural degradation.",
    keywords: ["capacitance", "electrolysis", "corrosion", "dielectric constant", "solder-mask", "calibration durability"]
  },
  {
    id: 4,
    question: "Explain how you implemented safety and dry-run pump protection in your microcontroller firmware.",
    hrAnswer: "Displays a critical attention to safety, damage prevention, and fault tolerance—signs of an experienced developer.",
    techAnswer: "Operating an irrigation electrical pump when the water supply reservoir is exhausted causes the motor to overheat and melt its windings. In my firmware, I engineered a double-threshold logical layer. Before triggering the pump relay, the microcontroller evaluates the ultrasonic reservoir level indicator. If the water storage drops below a strict safety calibration limit of 10%, the firmware locks out the relay driver, generates a critical logging alarm, and overrides active sensor triggers.",
    keywords: ["dry-run protection", "motor burnout", "ultrasonic", "safety lockout", "relay calibration", "double-threshold"]
  },
  {
    id: 5,
    question: "Why did you choose MQTT over HTTP Web APIs for transmitting telemetry in your system design?",
    hrAnswer: "Tests your fundamental understanding of networking protocols, bandwidth optimization, and the limits of battery-powered IoT systems.",
    techAnswer: "HTTP is a heavy, pull-based client/server protocol requiring redundant TCP handshake roundtrips, large header formats, and polling overhead. MQTT is an extremely lightweight, push-based publish/subscribe socket protocol operating on a tiny client footprint. A standard packet requires only a 2-byte header. This drastically reduces Wi-Fi network traffic, slashes power consumption, and allows low-latency, real-time command routing to multi-device systems.",
    keywords: ["MQTT", "Publish", "Subscribe", "overhead", "TCP handshake", "lightweight", "Real-time", "packet header"]
  },
  {
    id: 6,
    question: "How does the active-low physical state of the standard 5V Relay module impact safety during system start?",
    hrAnswer: "Highlights your hands-on laboratory experience and awareness of hardware boot conditions and electric safety.",
    techAnswer: "Most amateur IoT microcontrollers automatically default to bringing GPIO pins LOW (0V) on boot or during power failures. If your code does not configure the pin as an active OUTPUT pulled HIGH immediately during boot setup, an active-low relay will sink current and switch ON, causing the irrigation pump to start flooding the crops uncontrollably during a reboot. I prevent this by executing 'pinMode(RELAY_PIN, OUTPUT)' followed instantaneously by 'digitalWrite(RELAY_PIN, HIGH)' in the very first lines of the Arduino boot setup.",
    keywords: ["active-low", "boot behavior", "GPIO pull-up", "uncontrolled flooding", "setup initialization", "relay switch"]
  },
  {
    id: 7,
    question: "How do you calibrate raw ADC analog voltages from soil probes to realistic moisture percentages?",
    hrAnswer: "Demonstrates research discipline and engineering rigor in calibration, mapping, and mathematics.",
    techAnswer: "To map raw ADC readings, I record two endpoints: dry air and fully saturated water. Dry air registers high voltage values on the ADC (around 3200 out of 4095 on ESP32 12-bit ADC). Submerged water registers low voltage (around 1200). In the ESP32 code, I implement the mathematical 'map()' function: 'mappedPercent = map(rawAnalog, dryVal, wetVal, 0, 100)'. I combine this with a 'constrain(mappedPercent, 0, 100)' function to prevent values leaking outside the physical boundaries during salt/moisture fluctuations.",
    keywords: ["ADC calibration", "map()", "constrain()", "12-bit analog", "dielectric moisture", "voltage mapping"]
  },
  {
    id: 8,
    question: "If your soil moisture sensor fluctuates wildly due to stray electrical interference on the line, how would you stabilize it?",
    hrAnswer: "Shows practical hardware problem-solving, noise filtering techniques, and digital signal processing.",
    techAnswer: "I would use a two-pronged solution: first, a hardware bypass capacitor (0.1µF) soldered closely across VCC and GND pins of the sensor to filter out source noise. Second, a software digital filter. I would code an exponential moving average (EMA) filter or a rolling median buffer of the last 10 ADC samples. The EMA updates with 'averagedValue = (alfa * currentVal) + ((1 - alfa) * previousAveraged)', dampening sharp high-frequency spikes.",
    keywords: ["bypass capacitor", "noise filtering", "EMA", "rolling buffer", "moving average", "ADC stabilization"]
  },
  {
    id: 9,
    question: "How would you expand this standalone smart farm node to support a decentralized system of 50 local fields?",
    hrAnswer: "Assess your scalability vision, enterprise systems architecture, and cost/power budgeting capability.",
    techAnswer: "Equipping 50 field nodes with Wi-Fi is impractical; Wi-Fi has short ranges (50m) and high battery drain (up to 200mA during Tx). Instead, I would migrate the field network topology to LoRa (Long Range) or ESP-NOW. Individual cheap battery-powered nodes would capture sensor properties and transmit brief raw byte formats to a centrally situated solar-powered ESP32 Base Gateway. The single gateway node serves as the WAN hub, converting LoRa inputs to MQTT payloads to publish over cellular or Wi-Fi.",
    keywords: ["decentralized LoRa", "ESP-NOW", "star topology", "WAN Gateway", "power consumption", "byte payloads"]
  },
  {
    id: 10,
    question: "Why should we avoid loading actual API credentials directly in our public GitHub codebase?",
    hrAnswer: "Verifies standard professional software collaboration norms, code security, and prevention of cloud credentials leaks.",
    techAnswer: "Uploading unencrypted keys or tokens (like Blynk auth tokens, Wi-Fi passwords, or ThingSpeak APIs) to GitHub allows visual inspection by malicious bots crawling for targets. They can hijack your accounts, utilize your cloud credits, or brick your databases. I protect sensitive information by using an '.env.example' template to document variables, adding actual keys to local '.env' configurations, and appending the '.env' filename to '.gitignore' to prevent pushing private records to the master branches.",
    keywords: [".gitignore", ".env.example", "secrets leakage", "API leakage", "compromised credentials", "bot crawlers"]
  }
];

export default function EduGuide({ onCopyToken, copiedId }: EduGuideProps) {
  const [activeTab, setActiveTab] = useState<'concept' | 'tech' | 'architecture' | 'wiring' | 'phases' | 'interviews'>('concept');
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(1);
  const [wiringChecked, setWiringChecked] = useState<{ [key: string]: boolean }>({
    vcc_dht: false,
    gnd_dht: false,
    data_dht: false,
    moist_vcc: false,
    moist_gnd: false,
    moist_adc: false,
    relay_vcc: false,
    relay_gnd: false,
    relay_sig: false,
    ultras_gnd: false,
    ultras_echo: false,
  });

  const [selectedTech, setSelectedTech] = useState<string>('intermediate');
  const [testKeywords, setTestKeywords] = useState<string>("");
  const [testResult, setTestResult] = useState<{ score: number, matched: string[], missed: string[] } | null>(null);

  const toggleWiring = (key: string) => {
    setWiringChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTestKeywords = (questionId: number) => {
    const q = INTERVIEW_QUESTIONS.find(item => item.id === questionId);
    if (!q) return;

    const inputLower = testKeywords.toLowerCase();
    const matched: string[] = [];
    const missed: string[] = [];

    q.keywords.forEach(kw => {
      if (inputLower.includes(kw.toLowerCase())) {
        matched.push(kw);
      } else {
        missed.push(kw);
      }
    });

    const score = Math.round((matched.length / q.keywords.length) * 100);
    setTestResult({ score, matched, missed });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full" id="edu_guide_container">
      {/* Navigation Headers */}
      <div className="bg-slate-50 p-2 border-b border-slate-100 flex flex-wrap gap-1" id="edu_tab_header">
        {[
          { id: 'concept', label: '1. What is Smart Agri?', icon: Workflow },
          { id: 'tech', label: '2. Tech Options', icon: Cpu },
          { id: 'architecture', label: '3. Architecture', icon: Compass },
          { id: 'wiring', label: '4. Wiring Pinouts', icon: Wrench },
          { id: 'phases', label: '5. Phase Plan', icon: BookOpen },
          { id: 'interviews', label: '6. Interview Trainer', icon: HelpCircle }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                isActive 
                  ? 'bg-slate-900 text-white shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id={`edu_tab_btn_${tab.id}`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Space */}
      <div className="p-6 overflow-y-auto flex-1 min-h-0" id="edu_tab_body">
        
        {/* TAB 1: CONCEPT OVERVIEW */}
        {activeTab === 'concept' && (
          <div className="space-y-6" id="concept_section">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Project Explanation & IoT Foundations</h3>
              <p className="text-xs text-slate-500 mt-1">Understanding the impact and core architecture behind smart agriculture systems.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-semibold text-emerald-600 tracking-wider uppercase block mb-1">Simple Narrative Explanation</span>
                <h4 className="text-sm font-semibold text-slate-800 mb-2">What is this project exactly?</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Think of this system as building an <strong>automated nurse for crops</strong>. Instead of guessing when to water the soil, we attach a dampness probe to the dirt. That probe reports soil conditions to a central smart microchip (ESP32). If the dirt is dry, the microchip turns on a switch that runs a pipeline water pump. Once the dirt is wet, the microchip turns off the pump safely. All this live sensor telemetry is continuously beamed directly to a visual portal on the farmer's cell phone so they can keep tabs on the field from anywhere.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-semibold text-blue-600 tracking-wider uppercase block mb-1">Technical Standard Explanation</span>
                <h4 className="text-sm font-semibold text-slate-800 mb-2">The Industrial IoT Perspective</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  The system constitutes a closed-loop distributed feedback control pipeline. Edge sensors sample analog and digital waveforms (moisture charge, relative humidity, light photons, ultrasonic rebound intervals). A high-performance 32-bit controller digitizes coordinates, maps the indices, and implements a local safety state rule engine. The edge node packs attributes into an lightweight <strong>JSON payload</strong> and transmits it asynchronously via raw TCP sockets over <strong>MQTT publish/subscribe topologies</strong> to a remote broker, securing low-overhead updates.
                </p>
              </div>
            </div>

            <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-100/80">
              <h4 className="text-xs font-semibold text-amber-900 flex items-center gap-1.5 mb-1.5">
                <Info className="w-3.5 h-3.5 text-amber-600" />
                Problem Resolution & Water conservation Math
              </h4>
              <p className="text-xs text-amber-800 leading-relaxed">
                Traditional farming wastes up to <strong>30% of total clean energy water reserves</strong> through arbitrary time-clock grids. This smart agricultural framework prevents crop rotting, halts water evaporation runoffs, protects localized water pumps from running without supply, and gives startups data dashboards to predict water requirements depending on current weather vectors.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-800">Critical Pipeline Workflow</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center">
                {[
                  { step: '1', name: 'Sensing', desc: 'Moisture, Temp, Lux probe inputs', color: 'bg-emerald-50 text-emerald-700 border-emerald-150' },
                  { step: '2', name: 'ADC Raw', desc: 'Raw voltage digitization', color: 'bg-blue-50 text-blue-700 border-blue-150' },
                  { step: '3', name: 'Edge Rule', desc: 'Auto check thresholds', color: 'bg-purple-50 text-purple-700 border-purple-150' },
                  { step: '4', name: 'Actuation', desc: 'Relay pump triggers', color: 'bg-indigo-50 text-indigo-700 border-indigo-150' },
                  { step: '5', name: 'Serialize', desc: 'Telemetry packed in JSON', color: 'bg-pink-50 text-pink-700 border-pink-150' },
                  { step: '6', name: 'Beaming', desc: 'MQTT Broker dispatch', color: 'bg-orange-50 text-orange-700 border-orange-150' },
                  { step: '7', name: 'UI Alert', desc: 'Farmer web cockpit alerts', color: 'bg-sky-50 text-sky-700 border-sky-150' }
                ].map((wf) => (
                  <div key={wf.step} className={`p-2.5 rounded-xl border ${wf.color} flex flex-col justify-between h-28`}>
                    <span className="text-[10px] font-bold opacity-60 block uppercase">Step {wf.step}</span>
                    <span className="text-xs font-bold block my-1 leading-tight">{wf.name}</span>
                    <span className="text-[9px] block leading-normal opacity-90">{wf.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TECH STACKS */}
        {activeTab === 'tech' && (
          <div className="space-y-6" id="tech_section">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Multi-Tier Tech Stack Architectures</h3>
              <p className="text-xs text-slate-500 mt-1">Comparing classroom, cloud web systems, and heavy-duty field implementations.</p>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl" id="tech_selector">
              {TECH_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setSelectedTech(opt.key)}
                  className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    selectedTech === opt.key 
                      ? 'bg-white text-slate-900 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {opt.title}
                </button>
              ))}
            </div>

            {TECH_OPTIONS.filter(opt => opt.key === selectedTech).map(opt => (
              <div key={opt.key} className="border border-slate-100 rounded-2xl p-6 bg-slate-50 space-y-4" id={`tech_card_${opt.key}`}>
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <h4 className="text-md font-bold text-slate-800">{opt.level}</h4>
                  <span className="text-[10px] font-bold bg-slate-250 py-1 px-2 text-slate-800 uppercase tracking-widest rounded-full">{opt.mcu}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-emerald-600" />
                      Integrated Components
                    </h5>
                    <ul className="space-y-1.5">
                      {opt.sensors.map((s, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                          <CornerDownRight className="w-3 h-3 text-slate-400 mt-0.5 shrink-0" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2">
                      <span className="text-[10px] font-bold text-slate-500 block uppercase">Network Protocol</span>
                      <span className="text-xs text-slate-800 font-medium block">{opt.communication}</span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-500 block uppercase">Cloud Platform</span>
                      <span className="text-xs text-slate-800 font-medium block">{opt.cloud}</span>
                    </div>
                  </div>

                  <div className="space-y-3 border-t md:border-t-0 md:border-l border-slate-150 md:pl-4 pt-3 md:pt-0">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-emerald-700 block">✓ Key Pros</span>
                      {opt.pros.map((p, idx) => (
                        <div key={idx} className="text-xs text-slate-600 flex items-center gap-1">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1">
                      <span className="text-xs font-bold text-red-700 block">✗ Key Cons</span>
                      {opt.cons.map((c, idx) => (
                        <div key={idx} className="text-xs text-slate-600 flex items-center gap-1">
                          <span className="text-red-400 font-bold">✗</span>
                          <span>{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-slate-500" />
                    <div>
                      <span className="font-bold block text-slate-700">Target Learning Audience</span>
                      <p className="text-[11px] text-slate-500">{opt.targetAudience}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: SYSTEM ARCHITECTURE */}
        {activeTab === 'architecture' && (
          <div className="space-y-6" id="architecture_section">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Advanced Project System Architecture</h3>
              <p className="text-xs text-slate-500 mt-1">Multi-tier field node layout mapping and telemetry pipelines.</p>
            </div>

            <div className="bg-slate-950 font-mono text-emerald-400 p-4 rounded-xl text-[10px] overflow-x-auto whitespace-pre leading-relaxed border border-slate-900" id="text_architecture_diagram">
{`+========================================================================+
|               "FIELD SENSORS" AND "ACTUATORS" HARDWARE BLOCK           |
|                                                                        |
| +------------+     +------------+      +------------+     +----------+ |
| |   DHT22    |     | Capacitive |      | LDR Light  |     | HC-SR04  | |
| | (Temp/Hum) |     | Soil Probe |      | Sensor Res |     | Ultrasonic| |
| +-----+------+     +-----+------+      +-----+------+     +-----+----+ |
|       | Pin 4            | Pin 34            | Pin 35           | GPIO12/14|
+=======V==================V===================V==================V========+
|                                                                        |
|              +------------------------------------------+              |
|              |         ESP32 MICROCONTROLLER CHIP       |              |
|              |                                          |              |
|              |  * Maps Raw ADC Analog Pin Out Levels     |              |
|              |  * Checks Low Moisture Limits            |              |
|              |  * Integrates Safe Dry Protection Locks  |              |
|              |  * Formulates Telemetry JSON Object      |              |
|              +--------------------+---------------------+              |
|                                   |                                    |
|              +--------------------+---------------------+              |
|              |             5V Active-Low Relay          |              |
|              |       (Switches 12V Diaphragm Pump)      |              |
|              +------------------------------------------+              |
|                                                                        |
+===================================+====================================+
                                    |
                    [ Beamed over Wi-Fi, port 1883 ]
                                    |
+===================================V====================================+
|                      MQTT BROKER (e.g. HiveMQ server)                   |
|                                                                        |
|  - Topics: farm/node1/telemetry  [Sends JSON Data Frame Stream]        |
|  - Topics: farm/node1/command    [Receives Remote Switch Commands]     |
+===================================+====================================+
                                    |
                  [ Real-time Client Websocket Hooks ]
                                    |
+===================================V====================================+
|                       FARM CLIENT DASHBOARD UI                         |
|                                                                        |
|  - Renders Line Charts, Gauges, Active Threshold Lights, CSV Exporter  |
+========================================================================+`}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase block mb-1">Inputs / Sensing Tier</span>
                <p className="text-xs text-slate-600 leading-normal">
                  The local controller operates continuous ADC sampling of analog properties (dielectric charge shift representing moisture, and LDR voltage dividers representing lux). The DHT22 handles its own proprietary synchronous single-bus digital pulse outputs.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase block mb-1">Processing / Decision Tier</span>
                <p className="text-xs text-slate-600 leading-normal">
                  The controller checks threshold constraints locally (edge automation). It prioritizes <strong>ultrasonic dry protective lockouts</strong> over positive moisture triggers. If the safe reservoir volume is healthy AND soil is dry, the active-low relay coil drops to 0V.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase block mb-1">Communication Tier</span>
                <p className="text-xs text-slate-600 leading-normal">
                  Data translates to lightweight ASCII-based JSON format payloads and rides over standard wireless sockets utilizing the MQTT publish-subscribe system. It ensures that the terminal device remains responsive with less than 50ms latency.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: WIRING SCHEMATIC & CHECKLIST */}
        {activeTab === 'wiring' && (
          <div className="space-y-6" id="wiring_section">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Interactive Pin Connection Wiring Schematic</h3>
              <p className="text-xs text-slate-500 mt-1">Check off correct hardware connections to prevent short circuits or burning the ESP32 pins.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Wiring Checklist */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
                  <span>Pin Connection Checklist</span>
                  <span className="text-[11px] font-normal text-slate-500">
                    {Object.values(wiringChecked).filter(v => v).length} / {Object.keys(wiringChecked).length} Wire Lines Secured
                  </span>
                </h4>

                <div className="space-y-2 border border-slate-100 p-4 rounded-xl bg-slate-50 max-h-72 overflow-y-auto" id="checklist_container">
                  {[
                    { id: 'vcc_dht', label: '⚡ DHT22 VCC connect to ESP32 Pin 3.3V (Provides sensor bias)' },
                    { id: 'gnd_dht', label: '🔌 DHT22 GND connect to ESP32 Pin GND (Common ground rail)' },
                    { id: 'data_dht', label: '🟢 DHT22 DATA connect to ESP32 GPIO Pin 4 (Pull-up resistor: 10kΩ required)' },
                    { id: 'moist_vcc', label: '⚡ Capacitive Soil probe VCC connect to ESP32 3.3V' },
                    { id: 'moist_gnd', label: '🔌 Capacitive Soil probe GND connect to ESP32 GND' },
                    { id: 'moist_adc', label: '🟢 Capacitive Soil probe Analog Output (AO) to ESP32 GPIO Pin 34 (ADC1)' },
                    { id: 'relay_vcc', label: '⚡ 5V Relay module VCC connect to ESP32 Pin 5V (USB micro power node)' },
                    { id: 'relay_gnd', label: '🔌 5V Relay module GND connect to ESP32 Pin GND' },
                    { id: 'relay_sig', label: '🟢 5V Relay Signal trigger IN to ESP32 GPIO Pin 25' },
                    { id: 'ultras_gnd', label: '🔌 Ultrasonic HC-SR04 GND connect to ESP32 GND' },
                    { id: 'ultras_echo', label: '🟢 HC-SR04 Trigger to GPIO 12 & HC-SR04 Echo to GPIO 14 (Voltage divider recommended since Echo sends 5V but ESP32 pins operate strictly at 3.3V)' }
                  ].map((wire) => (
                    <label 
                      key={wire.id} 
                      className="flex items-start gap-2 p-2 rounded-lg bg-white border border-slate-100 hover:border-slate-200 cursor-pointer select-none transition-all"
                      id={`wiring_chk_label_${wire.id}`}
                    >
                      <input 
                        type="checkbox" 
                        checked={wiringChecked[wire.id]} 
                        onChange={() => toggleWiring(wire.id)}
                        className="mt-0.5 rounded text-emerald-650 cursor-pointer focus:ring-emerald-500 border-slate-350"
                        id={`wiring_chk_input_${wire.id}`}
                      />
                      <span className="text-[11px] text-slate-700 font-medium leading-tight">{wire.label}</span>
                    </label>
                  ))}
                </div>

                <div className="p-3 bg-red-50 rounded-xl border border-red-100 flex items-start gap-2 text-xs text-red-800 leading-normal">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <div>
                    <span className="font-bold block text-red-900">CRITICAL LAB SAFETY GUARD</span>
                    Never connect high-voltage AC wall power pumps directly to a breadboard. Always use an isolated, optocoupled relay package to switch external power supplies! Keep separate the 12V pump motor current loops and the fragile 3.3V microcontroller loops.
                  </div>
                </div>
              </div>

              {/* Text / ASCII breadboard layout */}
              <div className="bg-slate-900 rounded-xl p-4 font-mono text-slate-300 text-[10px] space-y-4 flex flex-col justify-between" id="visual_pinout_layout">
                <div>
                  <span className="text-[10px] uppercase text-emerald-400 font-bold tracking-wider block mb-2">// ESP32 Node Key Pins Map Layout</span>
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
                    <div>
                      <span className="text-slate-500 block">LEFT SIDE</span>
                      <div className="space-y-1 mt-1 text-slate-400">
                        <div>[3.3V] -----&gt; DHT22 VCC, Capacitive VCC</div>
                        <div>[EN]</div>
                        <div>[GPIO 36/VP]</div>
                        <div>[GPIO 39/VN]</div>
                        <div>[GPIO 34] &lt;-- Capacitive Analog Out</div>
                        <div>[GPIO 35] &lt;-- LDR Analog Input</div>
                        <div>[GPIO 32]</div>
                        <div>[GPIO 33]</div>
                        <div>[GND]   -----&gt; Common GROUND rail</div>
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500 block">RIGHT SIDE</span>
                      <div className="space-y-1 mt-1 text-slate-400">
                        <div>[5V/VIN] ---&gt; 5V Relay Module VCC</div>
                        <div>[GND]   ---&gt; Relay/Ultrasonic Ground</div>
                        <div>[GPIO 23]</div>
                        <div>[GPIO 22]</div>
                        <div>[GPIO 1]  &lt;-- Direct PC USB COM TX</div>
                        <div>[GPIO 3]  &lt;-- Direct PC USB COM RX</div>
                        <div>[GPIO 25] --&gt; Signal OUT to Relay Module</div>
                        <div>[GPIO 14] &lt;-- Ultrasonic ECHO input</div>
                        <div>[GPIO 12] --&gt; Ultrasonic TRIGGER output</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 shrink-0">
                  <span className="text-[9px] uppercase tracking-wider block text-slate-500 font-bold mb-1">Calibration Note</span>
                  <p className="text-[9.5px] leading-relaxed text-slate-400">
                    The ESP32 possesses 12-bit Analog-to-Digital registers yielding readings from 0 to 4095. Note that 1.2V models output around 3000 in dry ambient conditions and 1100 in deep water. Test your readings under dry and saturated states before writing final code constants!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: IMPLEMENTATION PHASES */}
        {activeTab === 'phases' && (
          <div className="space-y-6" id="phases_section">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Phase-Wise Engineering Implementation Plan</h3>
              <p className="text-xs text-slate-500 mt-1">A rigorous roadmap to plan, prototype, calibrate, code, and deploy the agricultural IoT device.</p>
            </div>

            <div className="relative border-l-2 border-slate-200 pl-6 ml-4 py-2 space-y-6" id="phases_timeline">
              {[
                {
                  phase: "Phase 1: Environment & IDE Setup",
                  desc: "Configure local workspace, compile compilers, prepare external libraries.",
                  why: "A misconfigured IDE crashes on basic header compilation imports, blocking development.",
                  output: "Arduino IDE 2.x recognizing ESP32 boards, flashing standard blink sketches successfully.",
                  pitfall: "Installing the incorrect 'DHT Sensor' variant (Adafruit version requires 'Adafruit Unified Sensor' tool helper to compile properly)."
                },
                {
                  phase: "Phase 2: Sensor Wiring Integration",
                  desc: "Connect and secure the sensors to the 3.3V bias rails of the breadboard safely.",
                  why: "Flawed pin paths trigger internal short circuits, potentially permanently damaging inputs.",
                  output: "Full physical connections aligned cleanly in clean wire paths.",
                  pitfall: "Connecting sensors requiring 3.3V directly to the unshielded 5.0V nodes, causing thermal degradation of the component."
                },
                {
                  phase: "Phase 3: Code Acquisition & Local Logging",
                  desc: "Program standard sensor readings into Serial outputs with constrain ranges.",
                  why: "Allows reading validation and maps actual boundaries prior to wiring cloud brokers.",
                  output: "Clear serial monitor readings in °C and mapped percentages printing every 2 seconds.",
                  pitfall: "Failing to check 'isnan()' before utilizing floats from DHT, causing operations calculations to output zero."
                },
                {
                  phase: "Phase 4: Calibration & Actuator Relay Control",
                  desc: "Program active-low solid-state relay behaviors. Correlate pump triggers with soil levels.",
                  why: "Secures actual localized automation on the hardware itself, providing standalone operation.",
                  output: "Active relay state switches green/red based on dry triggers mapped in memory.",
                  pitfall: "Neglecting the active-low pull up behavior on boot, leading to accidental crop flooding during power-on reboots."
                },
                {
                  phase: "Phase 5: Cloud Dashboard Integration",
                  desc: "Publish packed JSON coordinate payloads to MQTT brokers, configure client widget panels.",
                  why: "Provides remote field visibility and centralizes agricultural data archives.",
                  output: "Gauges on dashboards updating instantly in lockstep with field sensors.",
                  pitfall: "Publishing payloads with high-frequency rates (&lt;500ms) on public brokers, leading to throttling or dropped connections."
                }
              ].map((p, idx) => (
                <div key={idx} className="relative space-y-1 text-xs" id={`phase_item_${idx}`}>
                  {/* Point */}
                  <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full border-2 border-emerald-500 bg-white flex items-center justify-center font-bold text-[8px] text-emerald-800">
                    {idx + 1}
                  </span>
                  <h4 className="font-bold text-slate-800">{p.phase}</h4>
                  <p className="text-slate-600 font-medium">{p.desc}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-2 pt-1 border-t border-slate-100 text-[11px] leading-relaxed">
                    <div>
                      <span className="font-bold text-cyan-800 block">Why?</span>
                      <span className="text-slate-500">{p.why}</span>
                    </div>
                    <div>
                      <span className="font-bold text-emerald-800 block">Expected Outcome</span>
                      <span className="text-slate-500">{p.output}</span>
                    </div>
                    <div>
                      <span className="font-bold text-red-800 block">Beginner Mistake</span>
                      <span className="text-slate-500">{p.pitfall}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: INTERVIEW TRAINER TOOL */}
        {activeTab === 'interviews' && (
          <div className="space-y-6" id="interviews_section">
            <div className="border-l-4 border-emerald-500 pl-4 py-1">
              <h3 className="text-lg font-semibold text-slate-900">Farming IoT Interview Preparation Portal</h3>
              <p className="text-xs text-slate-500 mt-1">Pre-built flashcards, questions, and an interactive keyword validator to test your knowledge.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="interviews_grid">
              {/* Question list (Left) */}
              <div className="md:col-span-1 border border-slate-100 rounded-xl overflow-hidden max-h-[420px] overflow-y-auto bg-slate-50 p-2 space-y-1" id="interview_q_list">
                {INTERVIEW_QUESTIONS.map(q => (
                  <button
                    key={q.id}
                    onClick={() => {
                      setSelectedQuestion(q.id);
                      setTestKeywords("");
                      setTestResult(null);
                    }}
                    className={`w-full text-left p-2 rounded-lg text-[11px] font-semibold transition-all border cursor-pointer ${
                      selectedQuestion === q.id 
                        ? 'bg-slate-900 border-slate-900 text-white' 
                        : 'bg-white hover:bg-slate-100 border-slate-100 text-slate-700'
                    }`}
                    id={`interview_q_btn_${q.id}`}
                  >
                    Q{q.id}: {q.question.substring(0, 48)}...
                  </button>
                ))}
              </div>

              {/* Question Detail & Verification (Right) */}
              <div className="md:col-span-2 space-y-4 border border-slate-100 p-4 rounded-xl" id="interview_q_detail">
                {selectedQuestion !== null && INTERVIEW_QUESTIONS.filter(q => q.id === selectedQuestion).map(q => (
                  <div key={q.id} className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest block mb-1">Interview Question #{q.id}</span>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{q.question}</h4>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="p-3 bg-sky-50 text-sky-900 rounded-xl border border-sky-100 leading-normal">
                        <strong className="text-sky-955 uppercase tracking-wide block text-[10px] mb-1">🎯 HR Response Pivot Guide (Why they ask & how to speak)</strong>
                        <p className="text-slate-700 leading-normal">{q.hrAnswer}</p>
                      </div>

                      <div className="p-3 bg-emerald-50 text-emerald-950 rounded-xl border border-emerald-105 leading-normal">
                        <strong className="text-emerald-955 uppercase tracking-wide block text-[10px] mb-1">💻 Technical Standard Response</strong>
                        <p className="text-slate-700 leading-normal font-medium">{q.techAnswer}</p>
                      </div>
                    </div>

                    {/* Interactive Keywords Scoring Tester */}
                    <div className="border border-slate-150 rounded-xl p-3 bg-slate-50/50 space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Self-Test: Answer the question in your own words!</span>
                        <p className="text-[11px] text-slate-500">Type your answer below. We will scan your inputs for crucial technical context keywords:</p>
                      </div>
                      <textarea
                        value={testKeywords}
                        onChange={(e) => setTestKeywords(e.target.value)}
                        placeholder="Type standard answers here (e.g. ESP32, active-low, mapping, water wastes, MQTT)..."
                        className="w-full h-16 p-2 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        id="interview_test_textarea"
                      />
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <div className="flex gap-1.5 flex-wrap">
                          {q.keywords.map(kw => (
                            <span 
                              key={kw} 
                              className={`text-[9px] py-0.5 px-1.5 rounded-md font-mono font-semibold ${
                                testResult?.matched.includes(kw) 
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-250' 
                                  : 'bg-slate-100 text-slate-450 border border-slate-200'
                              }`}
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => handleTestKeywords(q.id)}
                          className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-850 cursor-pointer"
                          id="interview_test_submit"
                        >
                          Check Keywords Matches
                        </button>
                      </div>

                      {testResult && (
                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span className="flex items-center gap-1">
                            {testResult.score >= 50 ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-amber-500" />
                            )}
                            Keyword Alignment Score: {testResult.score}%
                          </span>
                          <span className="text-[10.5px] text-slate-500 font-normal">
                            Matched: {testResult.matched.length} | Missed: {testResult.missed.length}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
