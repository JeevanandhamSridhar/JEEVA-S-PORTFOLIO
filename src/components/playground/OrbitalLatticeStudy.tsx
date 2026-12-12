import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';

function StudyMesh({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!meshRef.current || !ringRef.current) return;

    const targetX = reducedMotion ? 0.3 : state.pointer.y * 0.6;
    const targetY = reducedMotion ? 0.5 : state.pointer.x * 0.8;

    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      targetX,
      dt * 4
    );
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      targetY,
      dt * 4
    );

    if (!reducedMotion) {
      ringRef.current.rotation.z += dt * 0.4;
    }
  });

  return (
    <group>
      <mesh ref={meshRef}>
        <octahedronGeometry args={[1.15, 1]} />
        <meshBasicMaterial color="#e8ff5a" wireframe transparent opacity={0.78} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[1.65, 0.014, 10, 64]} />
        <meshBasicMaterial color="#f4f0e8" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export default function OrbitalLatticeStudy() {
  const reducedMotion = useReducedMotion();
  const { shouldUseLightweightFallback } = useWebGLSupport();

  if (shouldUseLightweightFallback) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <svg viewBox="0 0 180 180" width="130" height="130" fill="none">
          <circle
            cx="90"
            cy="90"
            r="68"
            stroke="#F4F0E8"
            strokeOpacity="0.25"
            strokeDasharray="4 5"
          />
          <polygon
            points="90,26 144,90 90,154 36,90"
            stroke="#E8FF5A"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    );
  }

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      aria-label="Interactive Three.js spatial wireframe study"
    >
      <StudyMesh reducedMotion={reducedMotion} />
    </Canvas>
  );
}
