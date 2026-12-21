import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { Layers, Activity, Flame, Sparkles, Thermometer } from 'lucide-react';
import TurbineBlade from './components/TurbineBlade';

export default function App() {
  const [wireframe, setWireframe] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showCollocation, setShowCollocation] = useState(true);

  const toggleBtnStyle = (active, activeColor) => ({
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    background: active ? activeColor : '#334155',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    fontWeight: 500,
  });

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Left Control Panel */}
      <aside style={{ width: '300px', padding: '20px', borderRight: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame color="#f97316" size={22} /> AeroTwin
          </h1>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
            PINN Thermal Stress Digital Twin
          </p>
        </div>

        {/* Visualization Layer Controls */}
        <div style={{ background: '#1e293b', padding: '14px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3 style={{ fontSize: '0.85rem', margin: '0 0 4px 0', color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Visualization Layers
          </h3>

          <button onClick={() => setShowHeatmap(!showHeatmap)} style={toggleBtnStyle(showHeatmap, '#ea580c')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Thermometer size={16} /> 3D Thermal Heatmap</span>
            <span>{showHeatmap ? 'ON' : 'OFF'}</span>
          </button>

          <button onClick={() => setShowCollocation(!showCollocation)} style={toggleBtnStyle(showCollocation, '#0284c7')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Sparkles size={16} /> Collocation Points</span>
            <span>{showCollocation ? 'ON' : 'OFF'}</span>
          </button>

          <button onClick={() => setWireframe(!wireframe)} style={toggleBtnStyle(wireframe, '#7c3aed')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Layers size={16} /> Mesh Wireframe</span>
            <span>{wireframe ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Live Telemetry Summary */}
        <div style={{ background: '#1e293b', padding: '14px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h3 style={{ fontSize: '0.85rem', margin: 0, color: '#cbd5e1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Thermal Telemetry
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span style={{ color: '#94a3b8' }}>Peak Temp (T_max)</span>
            <span style={{ color: '#f97316', fontWeight: 600 }}>1,242.4 K</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span style={{ color: '#94a3b8' }}>Base Temp (T_min)</span>
            <span style={{ color: '#38bdf8', fontWeight: 600 }}>312.8 K</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span style={{ color: '#94a3b8' }}>PDE Residual Loss</span>
            <span style={{ color: '#4ade80', fontWeight: 600 }}>2.14 × 10⁻⁵</span>
          </div>
        </div>

        {/* Status Footer */}
        <div style={{ background: '#1e293b', padding: '12px 14px', borderRadius: '8px', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#38bdf8' }}>
            <Activity size={16} />
            <span>Status: Week 2 Heatmap Ready</span>
          </div>
        </div>
      </aside>

      {/* Main 3D Viewport */}
      <main style={{ flex: 1, position: 'relative' }}>
        <Canvas camera={{ position: [4, 2, 5], fov: 45 }}>
          <color attach="background" args={['#0b1120']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 8, 5]} intensity={1.4} />
          <Environment preset="city" />

          <TurbineBlade
            wireframe={wireframe}
            showHeatmap={showHeatmap}
            showCollocation={showCollocation}
          />

          <Grid position={[0, -2.3, 0]} args={[10, 10]} cellColor="#1e293b" sectionColor="#334155" />
          <OrbitControls makeDefault />
        </Canvas>

        {/* Floating Temperature Legend Bar */}
        {showHeatmap && (
          <div style={{
            position: 'absolute',
            right: '24px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid #334155',
            borderRadius: '8px',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(6px)',
          }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1' }}>Temp (K)</span>
            <div style={{ display: 'flex', alignItems: 'stretch', gap: '8px', height: '180px' }}>
              <div style={{
                width: '14px',
                borderRadius: '4px',
                background: 'linear-gradient(to top, #0033ff, #00e5ff, #00ff66, #ffee00, #ff3300)',
              }} />
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '0.72rem', color: '#94a3b8' }}>
                <span>1250 K</span>
                <span>1000 K</span>
                <span>750 K</span>
                <span>500 K</span>
                <span>300 K</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}