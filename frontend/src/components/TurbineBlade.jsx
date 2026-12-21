import { useMemo } from 'react';
import * as THREE from 'three';

// Maps normalized temperature t (0.0 to 1.0) to a thermal heatmap RGB color
function temperatureToColor(t) {
  const clamped = Math.max(0, Math.min(1, t));
  const color = new THREE.Color();
  // Blue (0.66) -> Cyan -> Green -> Yellow -> Red (0.0)
  color.setHSL((1 - clamped) * 0.66, 0.95, 0.5);
  return color;
}

export default function TurbineBlade({
  wireframe = false,
  showHeatmap = true,
  showCollocation = true,
}) {
  const { geometry, collocationGeometry } = useMemo(() => {
    const geom = new THREE.BoxGeometry(1.2, 4.5, 0.25, 28, 70, 4);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const collocationPositions = [];

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Normalize height from 0 (base) to 1 (tip)
      const h = (y + 2.25) / 4.5;

      // Taper & airfoil camber
      x *= 1 - h * 0.25;
      z += Math.sin((x + 0.6) * 2.5) * 0.15;

      // Aerodynamic twist
      const twistAngle = h * 0.65;
      const newX = x * Math.cos(twistAngle) - z * Math.sin(twistAngle);
      const newZ = x * Math.sin(twistAngle) + z * Math.cos(twistAngle);
      pos.setXYZ(i, newX, y, newZ);

      // Mock PINN thermal field: hottest near the leading edge (high x) and upper blade
      const leadingEdgeHeat = (x + 0.6) / 1.2;
      const heightHeat = Math.pow(h, 0.75);
      const normalizedTemp = Math.min(1, Math.max(0, 0.15 + 0.55 * leadingEdgeHeat + 0.4 * heightHeat));

      const c = temperatureToColor(normalizedTemp);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      // Sample ~25% of surface vertices as visible collocation points
      if (i % 4 === 0) {
        collocationPositions.push(newX * 1.015, y, newZ * 1.015);
      }
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    const colGeom = new THREE.BufferGeometry();
    colGeom.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(collocationPositions, 3)
    );

    return { geometry: geom, collocationGeometry: colGeom };
  }, []);

  return (
    <group>
      {/* Main Turbine Blade Mesh */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors={showHeatmap}
          color={showHeatmap ? '#ffffff' : '#94a3b8'}
          metalness={showHeatmap ? 0.25 : 0.75}
          roughness={showHeatmap ? 0.4 : 0.25}
          wireframe={wireframe}
        />
      </mesh>

      {/* PINN Collocation Points Overlay */}
      {showCollocation && (
        <points geometry={collocationGeometry}>
          <pointsMaterial
            color="#38bdf8"
            size={0.045}
            sizeAttenuation
            transparent
            opacity={0.85}
          />
        </points>
      )}
    </group>
  );
}