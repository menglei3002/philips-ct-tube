import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";

interface CTTubePartsProps {
  explode?: number; // 0 = assembled, 1 = fully exploded
  rotation?: [number, number, number];
  highlight?: "housing" | "anode" | "cathode" | "bearing" | null;
  anodeGlow?: number; // 0-1 glow intensity
  bearingSpin?: boolean;
  wobble?: number; // bearing wobble amount for degraded tube
  materialVariant?: "standard" | "premium" | "degraded";
}

export const CTTubeParts: React.FC<CTTubePartsProps> = ({
  explode = 0,
  rotation = [0, 0, 0],
  highlight = null,
  anodeGlow = 0,
  bearingSpin = false,
  wobble = 0,
  materialVariant = "standard",
}) => {
  const frame = useCurrentFrame();

  const materials = useMemo(() => {
    const metal = new THREE.MeshStandardMaterial({
      color: "#8899aa",
      metalness: 0.85,
      roughness: 0.3,
    });
    if (materialVariant === "premium") {
      metal.color.set("#D4AF37");
      metal.roughness = 0.15;
    } else if (materialVariant === "degraded") {
      metal.color.set("#776655");
      metal.roughness = 0.5;
    }
    return { metal };
  }, [materialVariant]);

  const anodeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#cc8844",
        emissive: "#ff6600",
        emissiveIntensity: anodeGlow * 0.8,
        metalness: 0.7,
        roughness: 0.3,
      }),
    [anodeGlow]
  );

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#8899bb",
        metalness: 0.05,
        roughness: 0.1,
        transparent: true,
        opacity: 0.22,
        clearcoat: 0.05,
      }),
    []
  );

  const highlightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#00A3E0",
        emissive: "#00A3E0",
        emissiveIntensity: 2.0,
        metalness: 0.2,
        roughness: 0.2,
      }),
    []
  );

  const getMat = (part: string) => {
    if (highlight === part) return highlightMat;
    if (part === "anode") return anodeMat;
    if (part === "housing") return glassMat;
    return materials.metal;
  };

  const e = explode;
  const spinAngle = bearingSpin ? frame * 0.05 : 0;

  return (
    <group rotation={rotation}>
      {/* Housing — outer glass tube */}
      <mesh
        position={[0, e * 2.0, 0]}
        material={getMat("housing")}
      >
        <cylinderGeometry args={[0.44, 0.46, 2.4, 64]} />
      </mesh>

      {/* Anode disc — large rotating disc */}
      <mesh
        position={[0, 0.6 + e * 1.0, 0]}
        material={getMat("anode")}
      >
        <cylinderGeometry args={[0.38, 0.38, 0.12, 64]} />
      </mesh>
      {/* Anode bevel — angled edge */}
      <mesh
        position={[0, 0.66 + e * 1.0, 0]}
        material={getMat("anode")}
      >
        <torusGeometry args={[0.38, 0.03, 16, 64]} />
      </mesh>

      {/* Anode stem */}
      <mesh
        position={[0, 0.25 + e * 0.5, 0]}
        material={getMat("stem")}
      >
        <cylinderGeometry args={[0.06, 0.08, 0.7, 32]} />
      </mesh>

      {/* Cathode — electron emitter at bottom */}
      <mesh
        position={[0, -0.7 - e * 0.8, 0]}
        material={getMat("cathode")}
      >
        <cylinderGeometry args={[0.12, 0.14, 0.35, 32]} />
      </mesh>
      {/* Cathode filament housing */}
      <mesh
        position={[0, -0.5 - e * 0.8, 0]}
        material={getMat("cathode")}
      >
        <cylinderGeometry args={[0.08, 0.12, 0.12, 32]} />
      </mesh>

      {/* Bearing assembly */}
      {/* Outer race */}
      <mesh
        position={[0, -0.2 + wobble * Math.sin(frame * 0.3), 0]}
        rotation={[0, spinAngle, 0]}
        material={getMat("bearing")}
      >
        <cylinderGeometry args={[0.13, 0.13, 0.9, 32]} />
      </mesh>
      {/* Inner shaft */}
      <mesh
        position={[0, -0.2 + wobble * Math.sin(frame * 0.3 + 0.5), 0]}
        rotation={[0, spinAngle, 0]}
        material={getMat("stem")}
      >
        <cylinderGeometry args={[0.07, 0.07, 0.9, 32]} />
      </mesh>

      {/* Base flange */}
      <mesh position={[0, -1.1, 0]} material={materials.metal}>
        <torusGeometry args={[0.42, 0.04, 16, 64]} />
      </mesh>

      {/* Cooling ports — small tubes at base */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(angle) * 0.43,
            -1.15,
            Math.sin(angle) * 0.43,
          ]}
          material={materials.metal}
        >
          <cylinderGeometry args={[0.03, 0.03, 0.12, 16]} />
        </mesh>
      ))}
    </group>
  );
};

// Full scene wrapper with default size
interface CTTubeSceneProps extends CTTubePartsProps {
  scale?: number;
}

export const CTTube: React.FC<CTTubeSceneProps> = ({ scale = 1, ...props }) => {
  return (
    <group scale={scale}>
      <CTTubeParts {...props} />
    </group>
  );
};
