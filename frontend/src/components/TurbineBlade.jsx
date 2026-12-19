import { useMemo } from 'react';
import * as THREE from 'three';

export default function TurbineBlade({ wireframe = false }) {
  // Generate a procedural twisted turbine blade geometry
  const geometry = useMemo(() => {
    const geom = new THREE.BoxGeometry(1.2, 4.5, 0.25, 24, 60, 4);
    const pos = geom.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Normalize height from 0 (base) to 1 (tip)
      const h = (y + 2.25) / 4.5;

      // Taper the blade width slightly toward the tip
      x *= 1 - h * 0.25;

      // Curve the cross-section into an airfoil camber
      z += Math.sin((x + 0.6) * 2.5) * 0.15;

      // Apply aerodynamic twist along the Y-axis
      const twistAngle = h * 0.65;
      const newX = x * Math.cos(twistAngle) - z * Math.sin(twistAngle);
      const newZ = x * Math.sin(twistAngle) + z * Math.cos(twistAngle);

      pos.setXYZ(i, newX, y, newZ);
    }

    geom.computeVertexNormals();
    return geom;
  }, []);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color="#94a3b8"
        metalness={0.75}
        roughness={0.25}
        wireframe={wireframe}
      />
    </mesh>
  );
}