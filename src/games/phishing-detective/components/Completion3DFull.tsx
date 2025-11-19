import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";

// Trophy 3D
function Trophy3D() {
  const trophyRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (trophyRef.current) {
      trophyRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      trophyRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <group ref={trophyRef}>
      <mesh position={[0, -1.5, 0]}>
        <cylinderGeometry args={[0.8, 0.6, 0.3, 32]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 1, 16]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.6, 0.4, 0.8, 32]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  );
}

// Confetti
function Confetti() {
  const particles = Array.from({ length: 100 }, (_, i) => ({
    position: [
      (Math.random() - 0.5) * 20,
      Math.random() * 10,
      (Math.random() - 0.5) * 20,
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
        meshRef.current.position.y = 10;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.15, 0.15, 0.15]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
    </mesh>
  );
}

// Score Display 3D
function ScoreDisplay3D({ preScore, postScore }: { preScore: number; postScore: number }) {
  const improvement = postScore - preScore;

  return (
    <group position={[0, -2.5, 0]}>
      {/* Pre Score */}
      <Text
        position={[-2, 0.5, 0]}
        fontSize={0.4}
        color="#64748b"
        anchorX="center"
        anchorY="middle"
      >
        Pre: {preScore}%
      </Text>
      {/* Post Score */}
      <Text
        position={[2, 0.5, 0]}
        fontSize={0.4}
        color="#22c55e"
        anchorX="center"
        anchorY="middle"
      >
        Post: {postScore}%
      </Text>
      {/* Improvement - Large, prominent number */}
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.8}
        color={improvement >= 0 ? "#22c55e" : "#ef4444"}
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        {improvement >= 0 ? '+' : ''}{improvement}%
      </Text>
    </group>
  );
}

// 3D Button
function Button3D({ 
  position, 
  label, 
  onClick, 
  variant = "default"
}: { 
  position: [number, number, number]; 
  label: string; 
  onClick: () => void;
  variant?: "default" | "outline";
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
    }
  });

  const getColor = () => {
    switch (variant) {
      case "outline": return "#6366f1";
      default: return "#a855f7";
    }
  };

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={onClick}
        scale={hovered ? 1.15 : 1}
      >
        <boxGeometry args={[2.5, 0.7, 0.3]} />
        <meshStandardMaterial 
          color={getColor()} 
          metalness={0.8} 
          roughness={0.2}
          emissive={getColor()}
          emissiveIntensity={hovered ? 0.6 : 0.3}
        />
      </mesh>
      <Text
        position={[0, 0, 0.2]}
        fontSize={0.18}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

// Main Scene
function CompletionScene({ 
  preScore, 
  postScore,
  onPlayAgain,
  onReturnToDashboard
}: { 
  preScore: number; 
  postScore: number;
  onPlayAgain: () => void;
  onReturnToDashboard: () => void;
}) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[10, 10, 10]} intensity={1.2} />
      <pointLight position={[-10, -10, -10]} intensity={0.6} color="#fbbf24" />
      <directionalLight position={[0, 10, 0]} intensity={1} />

      <Text
        position={[0, 4, 0]}
        fontSize={0.8}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
      >
        Game Complete!
      </Text>

      <Trophy3D />
      <Confetti />
      <ScoreDisplay3D preScore={preScore} postScore={postScore} />

      {/* 3D Buttons */}
      <Button3D
        position={[-2, -4, 0]}
        label="Play Again"
        onClick={onPlayAgain}
        variant="default"
      />
      <Button3D
        position={[2, -4, 0]}
        label="Return to Dashboard"
        onClick={onReturnToDashboard}
        variant="outline"
      />

      <OrbitControls enableZoom={true} enablePan={false} autoRotate autoRotateSpeed={0.5} minDistance={8} maxDistance={15} />
    </>
  );
}

interface Completion3DFullProps {
  preScore: number;
  postScore: number;
  onPlayAgain: () => void;
  onReturnToDashboard: () => void;
}

export default function Completion3DFull({ 
  preScore, 
  postScore,
  onPlayAgain,
  onReturnToDashboard
}: Completion3DFullProps) {
  const improvement = postScore - preScore;
  
  return (
    <div className="w-full h-screen fixed inset-0 z-50 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        <Suspense fallback={null}>
          <CompletionScene 
            preScore={preScore} 
            postScore={postScore}
            onPlayAgain={onPlayAgain}
            onReturnToDashboard={onReturnToDashboard}
          />
        </Suspense>
      </Canvas>
      
      {/* Overlay showing improvement number prominently */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="text-center">
          <div className="text-sm text-slate-300 mb-2 uppercase tracking-wide">Your Improvement</div>
          <div className={`text-8xl font-bold ${improvement >= 0 ? 'text-green-400' : 'text-red-400'} drop-shadow-2xl`}>
            {improvement >= 0 ? '+' : ''}{improvement}%
          </div>
        </div>
      </div>
    </div>
  );
}

