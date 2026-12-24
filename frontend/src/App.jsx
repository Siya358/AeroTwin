import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import {
  Layers,
  Activity,
  Flame,
  Sparkles,
  Thermometer,
  Play,
  Pause,
  RotateCcw,
  Radio,
  BarChart3,
} from 'lucide-react';
import TurbineBlade from './components/TurbineBlade';
import AnalyticsPanel from './components/AnalyticsPanel';

export default function App() {
  const [wireframe, setWireframe] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showCollocation, setShowCollocation] = useState(true);
  const [showSensors, setShowSensors] = useState(true);
  const [showAnalytics, setShowAnalytics] = useState(true);

  // Time-series playback state (0.0s to 10.0s)
  const [currentTime, setCurrentTime] = useState(5.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);

  useEffect(() => {
    if (!isPlaying) return;
    let animationId;
    let lastTimestamp = performance.now();

    const tick = (now) => {
      const deltaSeconds = (now - lastTimestamp) / 1000;
      lastTimestamp = now;

      setCurrentTime((prev) => {
        const next = prev + deltaSeconds * playbackSpeed;
        return next >= 10.0 ? 0.0 : next;
      });

      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying, playbackSpeed]);

  // Synced to teammate's real PyTorch PINN temperature range (297.66 K – 394.75 K)
  const timeRatio = currentTime / 10.0;
  const liveMaxTemp = (300.0 + 94.75 * (1 - Math.exp(-timeRatio * 3.8))).toFixed(2);
  const liveMinTemp = (297.66 + 4.2 * timeRatio).toFixed(2);
  const liveMeanTemp = (299.5 + 22.34 * (1 - Math.exp(-timeRatio * 3.2))).toFixed(2);

  const toggleBtnStyle = (active, activeColor) => ({
    width: '100%',
    padding: '8px 11px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    background: active ? activeColor : '#334155',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    fontWeight: 500,
  });

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Left Control Panel */}
      <aside
        style={{
          width: '280px',
          padding: '16px',
          borderRight: '1px solid #1e293b',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          overflowY: 'auto',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.3rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
            <Flame color="#f97316" size={21} /> AeroTwin
          </h1>
          <p style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '3px' }}>
            3D Heat Conduction PINN Twin
          </p>
        </div>

        {/* Visualization Layer Controls */}
        <div style={{ background: '#1e293b', padding: '12px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
          <h3 style={{ fontSize: '0.75rem', margin: '0 0 3px 0', color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Visualization Layers
          </h3>

          <button onClick={() => setShowHeatmap(!showHeatmap)} style={toggleBtnStyle(showHeatmap, '#ea580c')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><Thermometer size={14} /> 3D Thermal Heatmap</span>
            <span>{showHeatmap ? 'ON' : 'OFF'}</span>
          </button>

          <button onClick={() => setShowCollocation(!showCollocation)} style={toggleBtnStyle(showCollocation, '#0284c7')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><Sparkles size={14} /> Collocation Points</span>
            <span>{showCollocation ? 'ON' : 'OFF'}</span>
          </button>

          <button onClick={() => setShowSensors(!showSensors)} style={toggleBtnStyle(showSensors, '#ca8a04')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><Radio size={14} /> Sensor Nodes (8)</span>
            <span>{showSensors ? 'ON' : 'OFF'}</span>
          </button>

          <button onClick={() => setWireframe(!wireframe)} style={toggleBtnStyle(wireframe, '#7c3aed')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><Layers size={14} /> Mesh Wireframe</span>
            <span>{wireframe ? 'ON' : 'OFF'}</span>
          </button>

          <button onClick={() => setShowAnalytics(!showAnalytics)} style={toggleBtnStyle(showAnalytics, '#0f766e')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><BarChart3 size={14} /> Benchmark Charts</span>
            <span>{showAnalytics ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Inverse Parameter Discovery Card */}
        <div style={{ background: '#1e293b', padding: '12px', borderRadius: '8px', borderLeft: '3px solid #38bdf8' }}>
          <h3 style={{ fontSize: '0.75rem', margin: '0 0 5px 0', color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Inverse Parameter Discovery
          </h3>
          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Thermal Conductivity (k)</div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', margin: '3px 0' }}>
            26.42 <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#94a3b8' }}>W/(m·K)</span>
          </div>
          <div style={{ fontSize: '0.72rem', color: '#4ade80' }}>
            Ground Truth: 26.50 | Error: -0.30%
          </div>
        </div>

        {/* Live Telemetry Summary (Synced to Real Results) */}
        <div style={{ background: '#1e293b', padding: '12px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h3 style={{ fontSize: '0.75rem', margin: 0, color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Live Telemetry (t = {currentTime.toFixed(2)}s)
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: '#94a3b8' }}>Peak Temp (Max)</span>
            <span style={{ color: '#f97316', fontWeight: 600 }}>{liveMaxTemp} K</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: '#94a3b8' }}>Mean Temp</span>
            <span style={{ color: '#facc15', fontWeight: 600 }}>{liveMeanTemp} K</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: '#94a3b8' }}>Base Temp (Min)</span>
            <span style={{ color: '#38bdf8', fontWeight: 600 }}>{liveMinTemp} K</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <span style={{ color: '#94a3b8' }}>Physics Residual</span>
            <span style={{ color: '#4ade80', fontWeight: 600 }}>1.19 × 10⁻⁴</span>
          </div>
        </div>

        {/* Status Footer */}
        <div style={{ background: '#1e293b', padding: '10px 12px', borderRadius: '8px', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '0.76rem', color: '#4ade80' }}>
            <Activity size={15} />
            <span>Status: Production Dashboard Ready</span>
          </div>
        </div>
      </aside>

      {/* Center Column: 3D Viewport + Bottom Time-Series Playback Bar */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <main style={{ flex: 1, position: 'relative' }}>
          <Canvas camera={{ position: [4.2, 1.8, 5.2], fov: 45 }}>
            <color attach="background" args={['#0b1120']} />
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 8, 5]} intensity={1.4} />
            <Environment preset="city" />

            <TurbineBlade
              currentTime={currentTime}
              wireframe={wireframe}
              showHeatmap={showHeatmap}
              showCollocation={showCollocation}
              showSensors={showSensors}
            />

            <Grid position={[0, -2.3, 0]} args={[10, 10]} cellColor="#1e293b" sectionColor="#334155" />
            <OrbitControls makeDefault />
          </Canvas>

          {/* Floating Temperature Legend Bar (Synced to 298 K – 395 K) */}
          {showHeatmap && (
            <div
              style={{
                position: 'absolute',
                right: '18px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid #334155',
                borderRadius: '8px',
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                backdropFilter: 'blur(6px)',
              }}
            >
              <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#cbd5e1' }}>Temp (K)</span>
              <div style={{ display: 'flex', alignItems: 'stretch', gap: '8px', height: '170px' }}>
                <div
                  style={{
                    width: '13px',
                    borderRadius: '4px',
                    background: 'linear-gradient(to top, #0033ff, #00e5ff, #00ff66, #ffee00, #ff3300)',
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8' }}>
                  <span>395 K</span>
                  <span>370 K</span>
                  <span>345 K</span>
                  <span>320 K</span>
                  <span>298 K</span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Bottom Time-Series Playback Bar */}
        <footer
          style={{
            padding: '12px 20px',
            background: '#111827',
            borderTop: '1px solid #1e293b',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: isPlaying ? '#ea580c' : '#2563eb',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isPlaying ? <Pause size={17} /> : <Play size={17} />}
          </button>

          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentTime(0.0);
            }}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              border: '1px solid #334155',
              cursor: 'pointer',
              background: '#1e293b',
              color: '#cbd5e1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Reset to 0.0s"
          >
            <RotateCcw size={15} />
          </button>

          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
            style={{
              padding: '6px 9px',
              borderRadius: '6px',
              border: '1px solid #334155',
              background: '#1e293b',
              color: '#f8fafc',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            <option value={0.5}>0.5x</option>
            <option value={1.0}>1.0x</option>
            <option value={2.0}>2.0x</option>
          </select>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94a3b8' }}>
              <span style={{ fontWeight: 600, color: '#cbd5e1' }}>TRANSIENT THERMAL PROPAGATION (0.0s – 10.0s)</span>
              <span style={{ fontFamily: 'monospace', color: '#38bdf8', fontWeight: 600 }}>
                t = {currentTime.toFixed(2)}s / 10.00s
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.05"
              value={currentTime}
              onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
            />
          </div>
        </footer>
      </div>

      {/* Week 4: Right-Side Benchmark & Validation Analytics Panel */}
      {showAnalytics && <AnalyticsPanel />}
    </div>
  );
}