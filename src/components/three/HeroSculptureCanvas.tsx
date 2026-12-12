import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SculptureProps {
  reducedMotion: boolean;
}

function ProceduralSculpture({ reducedMotion }: SculptureProps) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const outerWireRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  const { basePositions, coreGeometry, particlePositions } = useMemo(() => {
    const geom = new THREE.IcosahedronGeometry(1.55, 3);
    const posAttr = geom.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(posAttr.array.length);
    base.set(posAttr.array);

    const count = 140;
    const pts = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.6 + ((i * 37) % 100) / 55;
      const theta = (i * 2.399963) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      pts[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pts[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pts[i * 3 + 2] = radius * Math.cos(phi);
    }

    return {
      basePositions: base,
      coreGeometry: geom,
      particlePositions: pts,
    };
  }, []);

  useFrame((state, delta) => {
    const safeDelta = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    if (groupRef.current) {
      const targetRotY = reducedMotion ? 0.35 : state.pointer.x * 0.42;
      const targetRotX = reducedMotion ? -0.15 : -state.pointer.y * 0.28;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        safeDelta * 3.2
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        safeDelta * 3.2
      );
    }

    if (reducedMotion) return;

    // Gentle organic harmonic breathing on the polyhedral core
    if (coreRef.current) {
      const posAttr = coreGeometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePositions[i];
        const by = basePositions[i + 1];
        const bz = basePositions[i + 2];
        const wave =
          Math.sin(bx * 1.9 + elapsed * 1.1) *
          Math.cos(by * 1.7 - elapsed * 0.9) *
          Math.sin(bz * 1.5 + elapsed * 0.7);
        const factor = 1 + wave * 0.085;
        arr[i] = bx * factor;
        arr[i + 1] = by * factor;
        arr[i + 2] = bz * factor;
      }
      posAttr.needsUpdate = true;
      coreGeometry.computeVertexNormals();
      coreRef.current.rotation.y += safeDelta * 0.14;
    }

    if (outerWireRef.current) {
      outerWireRef.current.rotation.y -= safeDelta * 0.09;
      outerWireRef.current.rotation.z += safeDelta * 0.06;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += safeDelta * 0.22;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.x -= safeDelta * 0.16;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Sculpted matte graphite inner core */}
      <mesh ref={coreRef} geometry={coreGeometry}>
        <meshStandardMaterial
          color="#17171d"
          metalness={0.86}
          roughness={0.28}
          flatShading
        />
      </mesh>

      {/* Architectural outer wireframe shell */}
      <mesh ref={outerWireRef} scale={1.16}>
        <icosahedronGeometry args={[1.55, 2]} />
        <meshBasicMaterial
          color="#f4f0e8"
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>

      {/* Electric accent orbital hairline */}
      <mesh ref={ringARef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[2.35, 0.012, 12, 120]} />
        <meshBasicMaterial color="#e8ff5a" transparent opacity={0.78} />
      </mesh>

      {/* Muted silver secondary ring */}
      <mesh ref={ringBRef} rotation={[-Math.PI / 3.2, -0.5, 0.4]}>
        <torusGeometry args={[2.72, 0.008, 12, 120]} />
        <meshBasicMaterial color="#9b9a94" transparent opacity={0.35} />
      </mesh>

      {/* Subtle spatial reference nodes */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f4f0e8"
          size={0.028}
          sizeAttenuation
          transparent
          opacity={0.42}
        />
      </points>
    </group>
  );
}

interface HeroSculptureCanvasProps {
  reducedMotion: boolean;
}

export default function HeroSculptureCanvas({
  reducedMotion,
}: HeroSculptureCanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.45} color="#f4f0e8" />
      <directionalLight position={[4, 5, 4]} intensity={1.8} color="#f4f0e8" />
      <directionalLight position={[-5, -3, -2]} intensity={1.1} color="#e8ff5a" />
      <pointLight position={[0, 2.5, 3]} intensity={0.85} color="#ffffff" />
      <ProceduralSculpture reducedMotion={reducedMotion} />
    </Canvas>
  );
}
