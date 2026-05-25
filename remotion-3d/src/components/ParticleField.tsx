import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";

interface ParticleFieldProps {
  count?: number;
  spread?: number;
  speed?: number;
  size?: number;
  color?: string;
}

export const ParticleField: React.FC<ParticleFieldProps> = ({
  count = 200,
  spread = 5,
  speed = 0.3,
  size = 0.02,
  color = "#88aacc",
}) => {
  const frame = useCurrentFrame();

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread * 2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread * 2;
    }
    return pos;
  }, [count, spread]);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color,
        size,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.7,
        transparent: true,
      }),
    [color, size]
  );

  // Shift particles subtly based on frame
  const offset = frame * speed * 0.01;

  return (
    <points position={[0, offset % (spread * 2) - spread, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <primitive object={mat} attach="material" />
    </points>
  );
};

// Orbiting ring particles
interface OrbitRingProps {
  radius?: number;
  count?: number;
  color?: string;
  speed?: number;
  tilt?: number;
}

export const OrbitRing: React.FC<OrbitRingProps> = ({
  radius = 1.2,
  count = 60,
  color = "#D4AF37",
  speed = 0.02,
  tilt = 0,
}) => {
  const frame = useCurrentFrame();
  const angle = frame * speed;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * radius;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = Math.sin(a) * radius;
    }
    return pos;
  }, [radius, count]);

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color,
        size: 0.04,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.8,
        transparent: true,
      }),
    [color]
  );

  return (
    <group rotation={[tilt, angle, 0]}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <primitive object={mat} attach="material" />
      </points>
    </group>
  );
};
