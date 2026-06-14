/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Folder, 
  FileCode, 
  FileText, 
  ChevronRight, 
  ChevronDown, 
  Copy, 
  Check, 
  Download,
  Terminal,
  Cpu
} from 'lucide-react';
import { ESP32_ARDUINO_CODE, PYTHON_SIMULATION_SCRIPT, FULL_HARDWARE_README } from '../codeSnippets';

interface FileStructureViewProps {
  onCopyToken: (text: string, id: string) => void;
  copiedId: string | null;
}

interface FileNode {
  name: string;
  type: 'folder' | 'file';
  description: string;
  contentCode?: string;
  children?: FileNode[];
}

export default function FileStructureView({ onCopyToken, copiedId }: FileStructureViewProps) {
  const [selectedFileCode, setSelectedFileCode] = useState<string>(ESP32_ARDUINO_CODE);
  const [selectedFileName, setSelectedFileName] = useState<string>('esp32_firmware.ino');
  const [copiedCodeFlag, setCopiedCodeFlag] = useState<boolean>(false);
  const [installOS, setInstallOS] = useState<'windows' | 'mac' | 'linux'>('windows');

  const fileTree: FileNode[] = [
    {
      name: 'arduino_code',
      type: 'folder',
      description: 'Contains physical ESP32 flashable C++ firmware code and MQTT configs.',
      children: [
        {
          name: 'esp32_firmware.ino',
          type: 'file',
          description: 'Production standards C++ microcontroller sketch. Samples, processes, protects and publishes telemetry.',
          contentCode: ESP32_ARDUINO_CODE
        }
      ]
    },
    {
      name: 'python_simulation',
      type: 'folder',
      description: 'Simulation node modules if physical sensors are missing.',
      children: [
        {
          name: 'main_sim.py',
          type: 'file',
          description: 'Interactive hardware sensor drift simulator with live CSV logging.',
          contentCode: PYTHON_SIMULATION_SCRIPT
        }
      ]
    },
    {
      name: 'dashboard',
      type: 'folder',
      description: 'Configurations and dashboard JSON panels.',
      children: [
        {
          name: 'node_red_config.json',
          type: 'file',
          description: 'Pre-assembled Node-RED Dashboard schema flow for one-click drag-drop import in local servers.',
          contentCode: `{
  "id": "farm_dashboard_flow",
  "label": "IoT Smart Agriculture Dashboard",
  "nodes": [
    { "type": "mqtt in", "topic": "farm/node1/telemetry", "broker": "HiveMQ" },
    { "type": "ui_gauge", "title": "Soil Moisture %" },
    { "type": "ui_gauge", "title": "Ambient Temperature" },
    { "type": "ui_switch", "title": "Manual Water Override" }
  ]
}`
        }
      ]
    },
    {
      name: 'data',
      type: 'folder',
      description: 'Persistent local analytics directories.',
      children: [
        {
          name: 'farm_sensor_log.csv',
          type: 'file',
          description: 'Structured database record logging historical temperature, humidity, light, level, and relay triggers.',
          contentCode: `Timestamp,Temperature_C,Humidity_Percent,Soil_Moisture_Percent,Solar_Intensity_Percent,Water_Reservoir_Percent,Pump_Relay_State
2026-06-14 00:00:05,24.5,58.0,65.0,20.0,95.0,OFF
2026-06-14 00:00:10,24.6,58.0,64.8,20.0,95.0,OFF
2026-06-14 00:00:15,24.8,57.9,64.6,20.0,95.0,OFF`
        }
      ]
    },
    {
      name: 'README.md',
      type: 'file',
      description: 'Full portfolio readme and instruction sheet.',
      contentCode: FULL_HARDWARE_README
    },
    {
      name: 'requirements.txt',
      type: 'file',
      description: 'Python system dependencies file.',
      contentCode: `paho-mqtt>=1.6.1\nrequests>=2.28.0\npytest>=7.1.0`
    },
    {
      name: '.gitignore',
      type: 'file',
      description: 'Explicitly excludes virtual environments, local logs, and private keys from git loops.',
      contentCode: `venv/\n*.log\n*.env\n.DS_Store`
    }
  ];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFileCode);
    setCopiedCodeFlag(true);
    setTimeout(() => setCopiedCodeFlag(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([selectedFileCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderConsoleSetup = () => {
    switch(installOS) {
      case 'windows':
        return (
          <div className="bg-slate-950 text-slate-350 p-4 rounded-xl font-mono text-[11px] space-y-1.5 leading-relaxed">
            <div><span className="text-emerald-500">:: Step 1 — Setup python and isolate workspace</span></div>
            <div>&gt; python -m venv venv</div>
            <div>&gt; .\venv\Scripts\activate.ps1</div>
            <div><span className="text-emerald-500">:: Step 2 — Install necessary libraries</span></div>
            <div>&gt; pip install -r requirements.txt</div>
            <div><span className="text-emerald-500">:: Step 3 — Boot up the virtual edge computer node</span></div>
            <div>&gt; python main_sim.py</div>
          </div>
        );
      case 'mac':
        return (
          <div className="bg-slate-950 text-slate-350 p-4 rounded-xl font-mono text-[11px] space-y-1.5 leading-relaxed">
            <div><span className="text-emerald-500"># Step 1 — Verify Python 3 & establish environment sandbox</span></div>
            <div>$ python3 -m venv venv</div>
            <div>$ source venv/bin/activate</div>
            <div><span className="text-emerald-500"># Step 2 — Load packages requirements</span></div>
            <div>$ pip install -r requirements.txt</div>
            <div><span className="text-emerald-500"># Step 3 — Run microcontroller loop</span></div>
            <div>$ python3 main_sim.py</div>
          </div>
        );
      case 'linux':
        return (
          <div className="bg-slate-950 text-slate-350 p-4 rounded-xl font-mono text-[11px] space-y-1.5 leading-relaxed">
            <div><span className="text-emerald-500"># Step 1 — Install standard system tools and venv tools</span></div>
            <div>$ sudo apt update && sudo apt install python3-venv python3-pip -y</div>
            <div>$ python3 -m venv venv</div>
            <div>$ source venv/bin/activate</div>
            <div><span className="text-emerald-500"># Step 2 — Populate dependencies</span></div>
            <div>$ pip install -r requirements.txt</div>
            <div><span className="text-emerald-500"># Step 3 — Run script simulation</span></div>
            <div>$ python3 main_sim.py</div>
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full" id="file_structure_layout">
      
      {/* LEFT COLUMN: GitHub Structure Map & installation guides */}
      <div className="lg:col-span-1 space-y-6 flex flex-col h-full overflow-hidden" id="left_column_file_panel">
        
        {/* GitHub Repository Map Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 flex-1 min-h-0 overflow-y-auto space-y-4" id="github_map_card">
          <div className="flex items-center gap-2">
            <Folder className="w-5 h-5 text-emerald-650" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Portfolio GitHub Repository Tree</h4>
              <p className="text-[10px] text-slate-500">Click on any file node to load the corresponding complete commented file code on the right reader panel.</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 font-mono text-xs text-slate-700 space-y-3" id="github_tree_nodes">
            {fileTree.map((item, idx) => {
              if (item.type === 'folder') {
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-900 font-semibold bg-slate-50 py-1 px-2 rounded-md">
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      <Folder className="w-4 h-4 text-emerald-650 shrink-0" />
                      <span>{item.name}/</span>
                    </div>
                    <div className="pl-6 space-y-1 border-l border-slate-150 ml-3.5">
                      {item.children?.map((child, cidx) => (
                        <button
                          key={cidx}
                          onClick={() => {
                            setSelectedFileCode(child.contentCode || "");
                            setSelectedFileName(child.name);
                          }}
                          className={`w-full flex items-start gap-1.5 text-left py-1 px-2 rounded-md transition-all cursor-pointer ${
                            selectedFileName === child.name 
                              ? 'bg-slate-900 text-white font-medium' 
                              : 'hover:bg-slate-100 text-slate-600'
                          }`}
                          id={`file_lnk_${child.name}`}
                        >
                          <FileCode className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <span className="block truncate font-mono text-[11px]">{child.name}</span>
                            <span className={`block text-[9px] leading-tight ${selectedFileName === child.name ? 'text-slate-350' : 'text-slate-450'}`}>
                              {child.description}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              } else {
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedFileCode(item.contentCode || "");
                      setSelectedFileName(item.name);
                    }}
                    className={`w-full flex items-start gap-1.5 text-left py-1.5 px-2 rounded-md transition-all cursor-pointer ${
                      selectedFileName === item.name 
                        ? 'bg-slate-900 text-white font-medium' 
                        : 'hover:bg-slate-100 text-slate-600'
                    }`}
                    id={`file_lnk_${item.name}`}
                  >
                    <FileText className="w-4 h-4 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <span className="block truncate font-mono text-[11px]">{item.name}</span>
                      <span className={`block text-[9px] leading-tight ${selectedFileName === item.name ? 'text-slate-350' : 'text-slate-400'}`}>
                        {item.description}
                      </span>
                    </div>
                  </button>
                );
              }
            })}
          </div>
        </div>

        {/* Console Execution Setup Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shrink-0 space-y-3" id="installation_setup_guide">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-slate-700" />
            <div>
              <h4 className="text-sm font-bold text-slate-900">Run Locally Command Steps</h4>
              <p className="text-[10px] text-slate-500">Configure environments and launch the Python emulator local machine loop.</p>
            </div>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-lg" id="os_selectors">
            {['windows', 'mac', 'linux'].map((os) => (
              <button
                key={os}
                onClick={() => setInstallOS(os as any)}
                className={`flex-1 text-center py-1 text-[10px] font-bold rounded-md uppercase transition-all cursor-pointer ${
                  installOS === os 
                    ? 'bg-white text-slate-900 shadow-xs' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {os}
              </button>
            ))}
          </div>

          {renderConsoleSetup()}
        </div>

      </div>

      {/* RIGHT COLUMN: Full commented file code editor reader */}
      <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-5 border border-slate-800 flex flex-col h-full overflow-hidden shadow-md" id="right_column_code_reader">
        {/* Code Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3 shrink-0" id="code_actions_bar">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 block" />
            </div>
            <span className="text-[11px] font-mono font-medium text-slate-350 bg-slate-950 py-0.5 px-2 rounded">
              {selectedFileName}
            </span>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-slate-200 hover:text-white rounded-lg text-xs font-semibold hover:bg-slate-750 transition-all cursor-pointer"
              id="btn_copy_code"
            >
              {copiedCodeFlag ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadCode}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-650 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-all cursor-pointer"
              id="btn_download_code"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download file</span>
            </button>
          </div>
        </div>

        {/* Main Code View Container */}
        <div className="flex-1 overflow-auto bg-slate-950 rounded-xl border border-slate-850 p-4 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre select-all select-all-code scrollbar-thin scrollbar-thumb-slate-800" id="code_area_text">
          {selectedFileCode}
        </div>
      </div>

    </div>
  );
}
