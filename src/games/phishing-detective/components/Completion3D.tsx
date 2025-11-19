import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";

// Trophy
function Trophy() {
  const trophyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (trophyRef.current) {
      trophyRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      trophyRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <group ref={trophyRef}>
      {/* Trophy Base */}
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[0.8, 0.6, 0.3, 32]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Trophy Stem */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 1, 16]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Trophy Cup */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.6, 0.4, 0.8, 32]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Trophy Handle Left */}
      <mesh position={[-0.6, 0.3, 0]} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.3, 0.05, 16, 32]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Trophy Handle Right */}
      <mesh position={[0.6, 0.3, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <torusGeometry args={[0.3, 0.05, 16, 32]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// Confetti Particles
function Confetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    position: [
      (Math.random() - 0.5) * 10,
      Math.random() * 5,
      (Math.random() - 0.5) * 10,
    ] as [number, number, number],
    color: ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#a855f7"][Math.floor(Math.random() * 5)],
  }));

  return (
    <>
      {particles.map((particle, i) => (
        <ConfettiPiece key={i} position={particle.position} color={particle.color} />
      ))}
    </>
  );
}

function ConfettiPiece({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y -= 0.02;
      if (meshRef.current.position.y < -5) {
        meshRef.current.position.y = 5;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
    </mesh>
  );
}

// Score Display
function ScoreDisplay({ preScore, postScore }: { preScore: number; postScore: number }) {
  const improvement = postScore - preScore;

  return (
    <group position={[0, -2.5, 0]}>
      <Html position={[-1.5, 0, 0]} center transform>
        <div className="text-slate-500 text-lg font-bold">Pre: {preScore}%</div>
      </Html>
      <Html position={[1.5, 0, 0]} center transform>
        <div className="text-green-500 text-lg font-bold">Post: {postScore}%</div>
      </Html>
      <Html position={[0, -0.6, 0]} center transform>
        <div className="text-yellow-400 text-base font-bold">+{improvement}% Improvement!</div>
      </Html>
    </group>
  );
}

// Main Scene
function Scene({ preScore, postScore }: { preScore: number; postScore: number }) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, 5, -5]} intensity={0.8} color="#fbbf24" />
      <directionalLight position={[0, 5, 0]} intensity={1} />

      <Trophy />
      <Confetti />
      <ScoreDisplay preScore={preScore} postScore={postScore} />

      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1} />
    </>
  );
}

interface Completion3DProps {
  preScore: number;
  postScore: number;
}

export default function Completion3D({ preScore, postScore }: Completion3DProps) {
  return (
    <div className="w-full h-96 rounded-lg overflow-hidden bg-gradient-to-br from-yellow-900/20 to-yellow-600/10 border border-border">
      <Canvas 
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene preScore={preScore} postScore={postScore} />
        </Suspense>
      </Canvas>
    </div>
  );
}

