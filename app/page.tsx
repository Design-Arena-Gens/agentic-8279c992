'use client';

import { useState, useEffect } from 'react';
import { Droplet, Thermometer, Radio, Cloud, AlertTriangle, Wifi, MapPin, Battery } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SensorData {
  nodeId: string;
  location: string;
  soilMoisture: number;
  temperature: number;
  waterLevel: number;
  batteryLevel: number;
  irrigationStatus: 'on' | 'off' | 'auto';
  lastUpdate: string;
  rssi: number;
}

interface HistoricalData {
  time: string;
  moisture: number;
  temperature: number;
  waterLevel: number;
}

export default function SmartAgricultureDashboard() {
  const [selectedNode, setSelectedNode] = useState<string>('node1');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Simulated sensor data - in real implementation, this would come from LoRa backend
  const [sensorNodes, setSensorNodes] = useState<SensorData[]>([
    {
      nodeId: 'node1',
      location: 'Terrace Farm A - Upper Slope',
      soilMoisture: 45,
      temperature: 24.5,
      waterLevel: 78,
      batteryLevel: 85,
      irrigationStatus: 'auto',
      lastUpdate: new Date().toLocaleTimeString(),
      rssi: -67
    },
    {
      nodeId: 'node2',
      location: 'Terrace Farm B - Middle Slope',
      soilMoisture: 32,
      temperature: 26.2,
      waterLevel: 62,
      batteryLevel: 72,
      irrigationStatus: 'on',
      lastUpdate: new Date().toLocaleTimeString(),
      rssi: -72
    },
    {
      nodeId: 'node3',
      location: 'Terrace Farm C - Lower Slope',
      soilMoisture: 68,
      temperature: 23.8,
      waterLevel: 45,
      batteryLevel: 91,
      irrigationStatus: 'off',
      lastUpdate: new Date().toLocaleTimeString(),
      rssi: -65
    }
  ]);

  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([
    { time: '00:00', moisture: 42, temperature: 22, waterLevel: 80 },
    { time: '04:00', moisture: 38, temperature: 21, waterLevel: 78 },
    { time: '08:00', moisture: 35, temperature: 24, waterLevel: 75 },
    { time: '12:00', moisture: 40, temperature: 27, waterLevel: 70 },
    { time: '16:00', moisture: 45, temperature: 26, waterLevel: 65 },
    { time: '20:00', moisture: 48, temperature: 23, waterLevel: 60 },
  ]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setSensorNodes(prevNodes =>
        prevNodes.map(node => ({
          ...node,
          soilMoisture: Math.max(20, Math.min(80, node.soilMoisture + (Math.random() - 0.5) * 5)),
          temperature: Math.max(18, Math.min(32, node.temperature + (Math.random() - 0.5) * 0.5)),
          waterLevel: Math.max(30, Math.min(95, node.waterLevel + (Math.random() - 0.5) * 3)),
          lastUpdate: new Date().toLocaleTimeString(),
          rssi: Math.max(-90, Math.min(-50, node.rssi + (Math.random() - 0.5) * 5))
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const currentNode = sensorNodes.find(node => node.nodeId === selectedNode);

  const getMoistureStatus = (moisture: number) => {
    if (moisture < 30) return { status: 'Low', color: 'text-red-600', bg: 'bg-red-50' };
    if (moisture < 50) return { status: 'Medium', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    return { status: 'Optimal', color: 'text-green-600', bg: 'bg-green-50' };
  };

  const getSignalStatus = (rssi: number) => {
    if (rssi > -60) return { status: 'Excellent', color: 'text-green-600' };
    if (rssi > -70) return { status: 'Good', color: 'text-blue-600' };
    if (rssi > -80) return { status: 'Fair', color: 'text-yellow-600' };
    return { status: 'Poor', color: 'text-red-600' };
  };

  const toggleIrrigation = (nodeId: string) => {
    setSensorNodes(prevNodes =>
      prevNodes.map(node =>
        node.nodeId === nodeId
          ? {
              ...node,
              irrigationStatus: node.irrigationStatus === 'on' ? 'off' : 'on'
            }
          : node
      )
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">🌱 Smart Agriculture - Hilly Regions</h1>
          <p className="text-gray-600">LoRa + Arduino IoT-Based Irrigation Monitoring System</p>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-700">LoRa Network Active</span>
            </div>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                autoRefresh
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {autoRefresh ? '🔄 Auto-Refresh ON' : '⏸️ Auto-Refresh OFF'}
            </button>
          </div>
        </div>

        {/* Node Selection */}
        <div className="mb-6 flex gap-3">
          {sensorNodes.map(node => (
            <button
              key={node.nodeId}
              onClick={() => setSelectedNode(node.nodeId)}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                selectedNode === node.nodeId
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <MapPin className="w-4 h-4 inline mr-2" />
              {node.nodeId.toUpperCase()}
            </button>
          ))}
        </div>

        {currentNode && (
          <>
            {/* Current Node Overview */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{currentNode.nodeId.toUpperCase()}</h2>
                  <p className="text-gray-600">{currentNode.location}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 mb-1">
                    <Wifi className="w-4 h-4" />
                    <span className={`text-sm font-medium ${getSignalStatus(currentNode.rssi).color}`}>
                      {getSignalStatus(currentNode.rssi).status} ({currentNode.rssi} dBm)
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">Last update: {currentNode.lastUpdate}</p>
                </div>
              </div>

              {/* Sensor Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Droplet className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">Soil Moisture</span>
                  </div>
                  <p className="text-3xl font-bold text-blue-700">{currentNode.soilMoisture.toFixed(1)}%</p>
                  <p className={`text-sm mt-1 ${getMoistureStatus(currentNode.soilMoisture).color}`}>
                    {getMoistureStatus(currentNode.soilMoisture).status}
                  </p>
                </div>

                <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Thermometer className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium text-gray-700">Temperature</span>
                  </div>
                  <p className="text-3xl font-bold text-orange-700">{currentNode.temperature.toFixed(1)}°C</p>
                  <p className="text-sm text-gray-600 mt-1">Normal range</p>
                </div>

                <div className="bg-cyan-50 rounded-lg p-4 border border-cyan-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Cloud className="w-5 h-5 text-cyan-600" />
                    <span className="text-sm font-medium text-gray-700">Water Level</span>
                  </div>
                  <p className="text-3xl font-bold text-cyan-700">{currentNode.waterLevel.toFixed(0)}%</p>
                  <p className="text-sm text-gray-600 mt-1">Tank capacity</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Battery className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-gray-700">Battery</span>
                  </div>
                  <p className="text-3xl font-bold text-green-700">{currentNode.batteryLevel}%</p>
                  <p className="text-sm text-gray-600 mt-1">Solar charging</p>
                </div>
              </div>

              {/* Irrigation Control */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 border border-green-100">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-1">Irrigation Control</h3>
                    <p className="text-sm text-gray-600">
                      Status:{' '}
                      <span
                        className={`font-bold ${
                          currentNode.irrigationStatus === 'on'
                            ? 'text-green-600'
                            : currentNode.irrigationStatus === 'auto'
                            ? 'text-blue-600'
                            : 'text-gray-600'
                        }`}
                      >
                        {currentNode.irrigationStatus.toUpperCase()}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => toggleIrrigation(currentNode.nodeId)}
                      className={`px-6 py-3 rounded-lg font-medium transition ${
                        currentNode.irrigationStatus === 'on'
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {currentNode.irrigationStatus === 'on' ? '⏹️ Turn OFF' : '▶️ Turn ON'}
                    </button>
                    <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
                      🤖 Auto Mode
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Historical Data Chart */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-4">24-Hour Sensor Trends</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={historicalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="moisture" stroke="#3b82f6" name="Soil Moisture (%)" strokeWidth={2} />
                  <Line type="monotone" dataKey="temperature" stroke="#f97316" name="Temperature (°C)" strokeWidth={2} />
                  <Line type="monotone" dataKey="waterLevel" stroke="#06b6d4" name="Water Level (%)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Alerts & System Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  Active Alerts
                </h3>
                <div className="space-y-3">
                  {currentNode.soilMoisture < 35 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-sm font-medium text-red-800">⚠️ Low soil moisture detected</p>
                      <p className="text-xs text-red-600 mt-1">Consider enabling irrigation</p>
                    </div>
                  )}
                  {currentNode.waterLevel < 50 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                      <p className="text-sm font-medium text-yellow-800">💧 Water tank below 50%</p>
                      <p className="text-xs text-yellow-600 mt-1">Refill recommended soon</p>
                    </div>
                  )}
                  {currentNode.batteryLevel < 30 && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <p className="text-sm font-medium text-orange-800">🔋 Battery low</p>
                      <p className="text-xs text-orange-600 mt-1">Check solar panel connection</p>
                    </div>
                  )}
                  {currentNode.soilMoisture >= 35 && currentNode.waterLevel >= 50 && currentNode.batteryLevel >= 30 && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="text-sm font-medium text-green-800">✅ All systems normal</p>
                      <p className="text-xs text-green-600 mt-1">No action required</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4">System Architecture</h3>
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">1.</span>
                    <p><strong>Arduino + Sensors:</strong> Reads soil moisture, temperature, water level data</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">2.</span>
                    <p><strong>LoRa Transmission:</strong> Long-range wireless communication (up to 10km)</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">3.</span>
                    <p><strong>Gateway + Cloud:</strong> Data forwarded to cloud server via WiFi/4G</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">4.</span>
                    <p><strong>Dashboard + SMS:</strong> Real-time monitoring and alerts to farmers</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold">5.</span>
                    <p><strong>Automation:</strong> Smart irrigation based on soil moisture thresholds</p>
                  </div>
                </div>
              </div>
            </div>

            {/* All Nodes Summary */}
            <div className="mt-6 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-800 mb-4">All Farm Nodes Overview</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Node</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Location</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Moisture</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Temp</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Water</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Battery</th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sensorNodes.map((node, idx) => (
                      <tr key={node.nodeId} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-4 py-3 font-medium text-gray-800">{node.nodeId.toUpperCase()}</td>
                        <td className="px-4 py-3 text-gray-600">{node.location}</td>
                        <td className="px-4 py-3">
                          <span className={`font-medium ${getMoistureStatus(node.soilMoisture).color}`}>
                            {node.soilMoisture.toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-700">{node.temperature.toFixed(1)}°C</td>
                        <td className="px-4 py-3 text-gray-700">{node.waterLevel.toFixed(0)}%</td>
                        <td className="px-4 py-3 text-gray-700">{node.batteryLevel}%</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              node.irrigationStatus === 'on'
                                ? 'bg-green-100 text-green-800'
                                : node.irrigationStatus === 'auto'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {node.irrigationStatus.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Smart India Hackathon 2025 - Smart Agriculture for Hilly Regions</p>
          <p className="mt-1">IoT-based LoRa + Arduino solution for efficient farming in remote terrains</p>
        </div>
      </div>
    </div>
  );
}
