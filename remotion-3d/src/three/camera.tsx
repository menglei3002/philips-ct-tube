import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";

// Camera that orbits around a target point, driven by frame number
export function useOrbitCamera(
  radius: number,
  speed: number,
  targetY = 0
): { position: [number, number, number]; target: [number, number, number] } {
  const frame = useCurrentFrame();
  const angle = frame * speed;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;
  const y = Math.sin(frame * speed * 0.7) * 0.3 + 0.5;
  return {
    position: [x, targetY + y, z],
    target: [0, targetY, 0],
  };
}

// Smooth dolly-in camera (moves closer over time)
export function useDollyCamera(
  startDistance: number,
  endDistance: number,
  durationFrames: number
): { position: [number, number, number]; target: [number, number, number] } {
  const frame = useCurrentFrame();
  const t = Math.min(frame / durationFrames, 1);
  const eased = t * (2 - t); // ease-out
  const z = startDistance + (endDistance - startDistance) * eased;
  return {
    position: [0, 0.3, z],
    target: [0, 0, 0],
  };
}

// Static camera at a fixed position
export function useStaticCamera(pos: [number, number, number]): {
  position: [number, number, number];
  target: [number, number, number];
} {
  return { position: pos, target: [0, 0, 0] };
}

// Helper to apply camera props in R3F
export function CameraController({
  position,
  target,
}: {
  position: [number, number, number];
  target: [number, number, number];
}) {
  const { camera } = useThree();
  camera.position.set(...position);
  camera.lookAt(...target);
  return null;
}
