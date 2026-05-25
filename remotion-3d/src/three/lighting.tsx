import React from "react";

// Studio lighting preset — key light, fill light, rim light
export const StudioLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.15} />
    <directionalLight position={[5, 3, 8]} intensity={0.9} color="#ffffff" />
    <directionalLight position={[-3, 1, -4]} intensity={0.3} color="#88aacc" />
    <directionalLight position={[0, -1, 1]} intensity={0.25} color="#ffccaa" />
    <pointLight position={[0, 0, 4]} intensity={0.2} color="#ffffff" />
  </>
);

// Dramatic single-light setup for hero shots
export const DramaticLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.08} />
    <spotLight
      position={[8, 4, 10]}
      angle={0.6}
      penumbra={0.5}
      intensity={1.4}
      color="#ffffff"
      castShadow
    />
    <directionalLight position={[-5, 0, -3]} intensity={0.3} color="#005CAB" />
    <pointLight position={[0, -2, 2]} intensity={0.15} color="#ff9944" />
  </>
);

// Technical blueprint lighting
export const TechLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.2} />
    <directionalLight position={[4, 6, 5]} intensity={0.8} color="#ddeeff" />
    <directionalLight position={[-2, -1, -3]} intensity={0.35} color="#88aacc" />
    <directionalLight position={[0, -3, 0]} intensity={0.2} color="#446688" />
  </>
);

// Warm, premium lighting for Tube for Life scene
export const PremiumLighting: React.FC = () => (
  <>
    <ambientLight intensity={0.12} />
    <directionalLight position={[6, 4, 8]} intensity={1.0} color="#fff8ee" />
    <directionalLight position={[-4, 2, -5]} intensity={0.4} color="#ffddaa" />
    <pointLight position={[2, 1, 3]} intensity={0.5} color="#D4AF37" />
    <pointLight position={[-2, -1, 1]} intensity={0.2} color="#ffaa55" />
  </>
);
