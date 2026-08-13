import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshWobbleMaterial, Torus, Sparkles, Box } from '@react-three/drei';
import * as THREE from 'three';

function MouseParallaxShowcase() {
  const meshGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const { innerWidth, innerHeight } = window;
      mousePos.current = {
        x: (e.clientX / innerWidth - 0.5) * 1.5,
        y: (e.clientY / innerHeight - 0.5) * 1.5,
      };
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  useFrame((_, delta) => {
    if (meshGroupRef.current) {
      // Smoothly interpolate rotation towards mouse position
      meshGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        meshGroupRef.current.rotation.y,
        mousePos.current.x * 0.8,
        delta * 3
      );
      meshGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        meshGroupRef.current.rotation.x,
        -mousePos.current.y * 0.8,
        delta * 3
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.4;
    }
  });

  return (
    <group ref={meshGroupRef}>
      {/* Outer Glowing Torus Ring */}
      <Torus ref={ringRef} args={[2.3, 0.08, 16, 100]}>
        <meshStandardMaterial
          color="#ec4899"
          emissive="#a855f7"
          emissiveIntensity={0.6}
          roughness={0.1}
          metalness={0.9}
        />
      </Torus>

      {/* Floating 3D Gift Box Showcase */}
      <Float speed={2.5} rotationIntensity={0.6} floatIntensity={1.2}>
        <mesh scale={1.35}>
          <boxGeometry args={[1.5, 1.5, 1.5]} />
          <MeshWobbleMaterial
            color="#f59e0b"
            emissive="#7c3aed"
            emissiveIntensity={0.5}
            roughness={0.12}
            metalness={0.95}
            factor={0.12}
            speed={1.4}
          />
        </mesh>
      </Float>

      {/* Floating Metallic Spheres */}
      <Float speed={3} rotationIntensity={1} floatIntensity={1.5}>
        <mesh position={[2, 1.2, -0.5]} scale={0.4}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} metalness={0.9} />
        </mesh>
      </Float>

      <Float speed={2} rotationIntensity={1} floatIntensity={1.2}>
        <mesh position={[-2, -1.2, 0.5]} scale={0.35}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial color="#ec4899" emissive="#be185d" emissiveIntensity={0.4} metalness={0.9} />
        </mesh>
      </Float>

      {/* Particle Stars */}
      <Sparkles count={70} scale={7} size={4} speed={0.5} color="#38bdf8" />
    </group>
  );
}

export const ThreeHeroCanvas: React.FC = () => {
  return (
    <div className="w-full h-[360px] sm:h-[460px] relative rounded-3xl overflow-hidden bg-slate-950/90 border border-purple-500/30 shadow-2xl group">
      
      {/* Background Neon Glow Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-purple-500/10 to-pink-500/10 pointer-events-none" />

      {/* 3D R3F Canvas */}
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[10, 10, 5]} intensity={1.8} color="#ec4899" />
        <pointLight position={[-10, -10, -5]} intensity={1.2} color="#06b6d4" />
        
        <MouseParallaxShowcase />
      </Canvas>

      {/* Canvas Overlay Badge */}
      <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md p-3.5 rounded-2xl border border-purple-500/30 flex items-center justify-between text-xs text-slate-300 pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-bold text-white">3D Mouse-Parallax Interactive Canvas</span>
        </div>
        <span className="text-[10px] text-slate-400 hidden sm:inline">Move cursor to tilt 360°</span>
      </div>
    </div>
  );
};
