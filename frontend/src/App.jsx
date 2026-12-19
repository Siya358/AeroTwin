import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import { Layers, Activity, Flame } from 'lucide-react';
import TurbineBlade from './components/TurbineBlade';

export default function App() {
  const [wireframe, setWireframe] = useState(false);

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0f172a', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Left Control Panel */}
      <aside style={{ width: '300px', padding: '20px', borderRight: '1px solid #1e293b', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame color="#f97316" size={22} /> AeroTwin
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            PINN Thermal Stress Digital Twin
          </p>
        </div>

        <div style={{ background: '#1e293b', padding: '14px', borderRadius: '8px' }}>
          <h3 style={{ fontSize: '0.9rem', margin: '0 0 12px 0', color: '#cbd5e1' }}>Mesh Controls</h3>
          <button
            onClick={() => setWireframe(!wireframe)}
            style={{
              width: '100%', padding: '10px', borderRadius: '6px', border: 'none', cursor: 'pointer',
              background: wireframe ? '#f97316' : '#334155', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}
          >
            <Layers size={16} />
            {wireframe ? 'Hide Mesh Wireframe' : 'Show Mesh Wireframe'}
          </button>
        </div>

        <div style={{ background: '#1e293b', padding: '14px', borderRadius: '8px', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#38bdf8' }}>
            <Activity size={16} />
            <span>Status: Week 1 Mesh Ready</span>
          </div>
        </div>
      </aside>

      {/* Main 3D Viewport */}
      <main style={{ flex: 1, position: 'relative' }}>
        <Canvas camera={{ position: [4, 2, 5], fov: 45 }}>
          <color attach="background" args={['#0b1120']} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 8, 5]} intensity={1.5} />
          <Environment preset="city" />
          
          <TurbineBlade wireframe={wireframe} />
          
          <Grid position={[0, -2.3, 0]} args={[10, 10]} cellColor="#1e293b" sectionColor="#334155" />
          <OrbitControls makeDefault />
        </Canvas>
      </main>
    </div>
  );
}