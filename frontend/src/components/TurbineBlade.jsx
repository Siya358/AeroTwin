import { useMemo, useEffect } from 'react';
import * as THREE from 'three';

// Maps normalized temperature t (0.0 to 1.0) to a thermal heatmap RGB color
function temperatureToColor(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const color = new THREE.Color();
  // Blue (0.66) -> Cyan -> Green -> Yellow -> Red (0.0)
  color.setHSL((1 - clamped) * 0.66, 0.95, 0.5);
  return color;
}

// Builds a procedural NACA-style twisted & tapered turbine airfoil mesh
function createAirfoilGeometry() {
  const uSegs = 64; // resolution around the airfoil profile
  const vSegs = 64; // resolution along the blade height
  const bladeHeight = 3.7;
  const baseY = -1.35;

  const ringSize = uSegs + 1;
  const vertexCount = (vSegs + 1) * ringSize;

  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const vertexMeta = new Float32Array(vertexCount * 2); // [leadingEdgeNorm, heightNorm]
  const collocationPositions = [];
  const indices = [];

  for (let v = 0; v <= vSegs; v++) {
    const h = v / vSegs; // 0 at shroud platform, 1 at blade tip
    const y = baseY + h * bladeHeight;

    // Aerodynamic parameters varying from root to tip
    const chord = 1.55 * (1 - 0.2 * h);
    const maxThickness = 0.24 * (1 - 0.28 * h);
    const camber = 0.26 * (1 - 0.15 * h);
    const twistAngle = -0.3 + h * 0.85;
    const sweepZ = Math.sin(h * Math.PI) * 0.08;

    for (let u = 0; u <= uSegs; u++) {
      const idx = v * ringSize + u;
      const theta = (u / uSegs) * Math.PI * 2;

      // s = 0 at leading edge, s = 1 at trailing edge
      const s = 0.5 * (1 - Math.cos(theta));
      const sign = Math.sin(theta) >= 0 ? 1 : -1;

      // NACA 4-digit thickness & parabolic camber distribution
      const yt =
        5 *
        maxThickness *
        (0.2969 * Math.sqrt(Math.max(0, s)) -
          0.126 * s -
          0.3516 * s * s +
          0.2843 * s * s * s -
          0.1015 * s * s * s * s);
      const yc = camber * 4 * s * (1 - s);

      const localX = (0.5 - s) * chord; // +chord/2 at leading edge, -chord/2 at trailing edge
      const localZ = (yc + sign * yt) * chord;

      // Apply aerodynamic twist around Y-axis
      const cosT = Math.cos(twistAngle);
      const sinT = Math.sin(twistAngle);
      const x = localX * cosT - localZ * sinT;
      const z = localX * sinT + localZ * cosT + sweepZ;

      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      // Store leading-edge proximity (1 = leading edge, 0 = trailing edge) and height
      vertexMeta[idx * 2] = 1 - s;
      vertexMeta[idx * 2 + 1] = h;

      // Sample collocation points evenly across the blade surface
      if (v % 3 === 0 && u % 3 === 0 && u < uSegs) {
        collocationPositions.push(x * 1.018, y, z * 1.018);
      }
    }
  }

  // Side surface triangles (outward-facing winding)
  for (let v = 0; v < vSegs; v++) {
    for (let u = 0; u < uSegs; u++) {
      const a = v * ringSize + u;
      const b = (v + 1) * ringSize + u;
      const c = (v + 1) * ringSize + (u + 1);
      const d = v * ringSize + (u + 1);
      indices.push(a, b, c, a, c, d);
    }
  }

  // Watertight top tip cap connecting upper and lower airfoil edges
  const topOffset = vSegs * ringSize;
  const half = uSegs / 2;
  for (let u = 0; u < half; u++) {
    const u1 = topOffset + u;
    const u2 = topOffset + u + 1;
    const l1 = topOffset + (uSegs - u);
    const l2 = topOffset + (uSegs - u - 1);
    indices.push(u1, l1, l2, u1, l2, u2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const collocationGeometry = new THREE.BufferGeometry();
  collocationGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(collocationPositions, 3)
  );

  // Place 8 virtual physical sensors along both pressure & suction faces
  const sensorCoords = [
    { v: 10, u: 8 },
    { v: 18, u: 54 },
    { v: 26, u: 14 },
    { v: 34, u: 48 },
    { v: 42, u: 6 },
    { v: 48, u: 56 },
    { v: 54, u: 12 },
    { v: 58, u: 44 },
  ];

  const sensorPositions = sensorCoords.map(({ v, u }) => {
    const idx = v * ringSize + u;
    return [
      positions[idx * 3] * 1.04,
      positions[idx * 3 + 1],
      positions[idx * 3 + 2] * 1.04,
    ];
  });

  return { geometry, collocationGeometry, vertexMeta, sensorPositions };
}

// Builds the serrated fir-tree mounting root (dovetail base)
function createFirTreeRootGeometry() {
  const shape = new THREE.Shape();
  // Symmetric stepped fir-tree cross-section (height ~0.75)
  shape.moveTo(-0.32, 0.0);
  shape.lineTo(0.32, 0.0);
  shape.lineTo(0.38, 0.14);
  shape.lineTo(0.28, 0.22);
  shape.lineTo(0.46, 0.36);
  shape.lineTo(0.34, 0.45);
  shape.lineTo(0.54, 0.6);
  shape.lineTo(0.45, 0.72);
  shape.lineTo(-0.45, 0.72);
  shape.lineTo(-0.54, 0.6);
  shape.lineTo(-0.34, 0.45);
  shape.lineTo(-0.46, 0.36);
  shape.lineTo(-0.28, 0.22);
  shape.lineTo(-0.38, 0.14);
  shape.closePath();

  const extrudeGeom = new THREE.ExtrudeGeometry(shape, {
    depth: 1.45,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });

  // Center extrusion along Z, rotate to align with blade chord, and place at base
  extrudeGeom.translate(0, 0, -0.725);
  extrudeGeom.rotateY(Math.PI / 2 - 0.3);
  extrudeGeom.translate(0, -2.25, 0);
  extrudeGeom.computeVertexNormals();
  return extrudeGeom;
}

export default function TurbineBlade({
  currentTime = 5.0,
  externalTemps = null,
  wireframe = false,
  showHeatmap = true,
  showCollocation = true,
  showSensors = true,
}) {
  const { geometry, collocationGeometry, vertexMeta, sensorPositions } = useMemo(
    () => createAirfoilGeometry(),
    []
  );

  const rootGeometry = useMemo(() => createFirTreeRootGeometry(), []);

  // Dynamically update airfoil vertex heatmap colors as time or backend data changes
  useEffect(() => {
    const colorAttr = geometry.attributes.color;
    const count = colorAttr.count;
    const timeFactor = Math.min(1, Math.max(0, currentTime / 10.0));

    for (let i = 0; i < count; i++) {
      let normalizedTemp;

      if (externalTemps && externalTemps.length === count) {
        normalizedTemp = (externalTemps[i] - 300) / 950;
      } else {
        const leadingEdge = vertexMeta[i * 2];
        const h = vertexMeta[i * 2 + 1];
        const steadyStateHeat = 0.08 + 0.56 * Math.pow(leadingEdge, 1.3) + 0.36 * Math.pow(h, 0.75);
        const propagationWave = 1 - Math.exp(-timeFactor * (1.7 + 2.5 * leadingEdge));
        normalizedTemp = 0.04 + steadyStateHeat * propagationWave;
      }

      const c = temperatureToColor(normalizedTemp);
      colorAttr.setXYZ(i, c.r, c.g, c.b);
    }

    colorAttr.needsUpdate = true;
  }, [currentTime, externalTemps, geometry, vertexMeta]);

  return (
    <group>
      {/* 1. Main Twisted NACA Airfoil Blade */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors={showHeatmap}
          color={showHeatmap ? '#ffffff' : '#94a3b8'}
          metalness={showHeatmap ? 0.28 : 0.78}
          roughness={showHeatmap ? 0.36 : 0.24}
          wireframe={wireframe}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 2. Shroud Platform (Transition collar between airfoil and root) */}
      <mesh position={[0, -1.44, 0]} rotation={[0, -0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.75, 0.18, 1.15]} />
        <meshStandardMaterial
          color={showHeatmap ? '#1d4ed8' : '#64748b'}
          metalness={0.65}
          roughness={0.32}
          wireframe={wireframe}
        />
      </mesh>

      {/* 3. Serrated Fir-Tree Mounting Root */}
      <mesh geometry={rootGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={showHeatmap ? '#1e3a8a' : '#475569'}
          metalness={0.72}
          roughness={0.3}
          wireframe={wireframe}
        />
      </mesh>

      {/* 4. PINN Collocation Points Overlay */}
      {showCollocation && (
        <points geometry={collocationGeometry}>
          <pointsMaterial
            color="#38bdf8"
            size={0.038}
            sizeAttenuation
            transparent
            opacity={0.8}
          />
        </points>
      )}

      {/* 5. 8 Physical Sensor Nodes */}
      {showSensors &&
        sensorPositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.052, 16, 16]} />
            <meshStandardMaterial
              color="#facc15"
              emissive="#facc15"
              emissiveIntensity={1.2}
            />
          </mesh>
        ))}
    </group>
  );
}