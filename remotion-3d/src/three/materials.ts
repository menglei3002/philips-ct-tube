import { useMemo } from "react";
import * as THREE from "three";

// Shared materials for consistent look across all scenes

export function useMetalMaterial(color: string, metalness = 0.85, roughness = 0.3) {
  return useMemo(
    () => new THREE.MeshStandardMaterial({ color, metalness, roughness }),
    [color, metalness, roughness]
  );
}

export function useGlowMaterial(color: string, intensity = 1.5) {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: intensity,
        metalness: 0.3,
        roughness: 0.2,
      }),
    [color, intensity]
  );
}

export function useGlassMaterial() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#88bbee",
        metalness: 0.05,
        roughness: 0.1,
        transparent: true,
        opacity: 0.25,
        envMapIntensity: 0.4,
        clearcoat: 0.1,
      }),
    []
  );
}

export function useCopperMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#E87722",
        metalness: 0.9,
        roughness: 0.25,
      }),
    []
  );
}

export function useGoldMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#D4AF37",
        metalness: 0.9,
        roughness: 0.2,
      }),
    []
  );
}

export function usePlatinumMaterial() {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#E5E4E2",
        metalness: 0.95,
        roughness: 0.15,
      }),
    []
  );
}
