import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";

// 3D Button Component
function Button3D({ 
  position, 
  label, 
  onClick, 
  variant = "default",
  disabled = false 
}: { 
  position: [number, number, number]; 
  label: string; 
  onClick: () => void;
  variant?: "default" | "success" | "danger" | "outline";
  disabled?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current && !disabled) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
    }
  });

  const getColor = () => {
    if (disabled) return "#64748b";
    switch (variant) {
      case "success": return "#22c55e";
      case "danger": return "#ef4444";
      case "outline": return "#6366f1";
      default: return "#6366f1";
    }
  };

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onPointerOver={() => !disabled && setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => !disabled && onClick()}
        scale={hovered && !disabled ? 1.15 : 1}
      >
        <boxGeometry args={[2.5, 0.7, 0.3]} />
        <meshStandardMaterial 
          color={getColor()} 
          metalness={0.8} 
          roughness={0.2}
          emissive={getColor()}
          emissiveIntensity={hovered && !disabled ? 0.6 : 0.3}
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
    </group>
  );
}

// Confetti
function Confetti() {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    position: [
      (Math.random() - 0.5) * 15,
      Math.random() * 8,
      (Math.random() - 0.5) * 15,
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
        meshRef.current.position.y = 8;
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

// Score Bar 3D
function ScoreBar3D({ score, requiredScore, position }: { score: number; requiredScore: number; position: [number, number, number] }) {
  const passed = score >= requiredScore;
  const percentage = Math.min(score / 100, 1);

  return (
    <group position={position}>
      {/* Background Bar */}
      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[4, 0.3, 0.1]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Score Bar */}
      <mesh position={[-2 + (percentage * 4) / 2, 0, 0]}>
        <boxGeometry args={[percentage * 4, 0.3, 0.15]} />
        <meshStandardMaterial 
          color={passed ? "#22c55e" : "#ef4444"} 
          emissive={passed ? "#22c55e" : "#ef4444"}
          emissiveIntensity={0.3}
        />
      </mesh>
      {/* Score Text */}
      <Text
        position={[0, 0.6, 0]}
        fontSize={0.3}
        color={passed ? "#22c55e" : "#ef4444"}
        anchorX="center"
        anchorY="middle"
      >
        {score}%
      </Text>
      {/* Required Text */}
      <Text
        position={[0, -0.5, 0]}
        fontSize={0.15}
        color="#94a3b8"
        anchorX="center"
        anchorY="middle"
      >
        Required: {requiredScore}%
      </Text>
    </group>
  );
}

// Main Scene
function LevelCompleteScene({
  levelNumber,
  score,
  requiredScore,
  xpEarned,
  correctAnswers,
  totalEmails,
  passed,
  isLastLevel,
  onNextLevel,
  onRetry,
  onLevelSelect,
}: {
  levelNumber: number;
  score: number;
  requiredScore: number;
  xpEarned: number;
  correctAnswers: number;
  totalEmails: number;
  passed: boolean;
  isLastLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onLevelSelect: () => void;
}) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[10, 10, 10]} intensity={1.2} />
      <pointLight position={[-10, -10, -10]} intensity={0.6} color={passed ? "#22c55e" : "#ef4444"} />
      <directionalLight position={[0, 10, 0]} intensity={1} />

      {/* Title */}
      <Text
        position={[0, 4, 0]}
        fontSize={0.6}
        color={passed ? "#22c55e" : "#ef4444"}
        anchorX="center"
        anchorY="middle"
      >
        Level {levelNumber} {passed ? "Complete!" : "Failed"}
      </Text>

      {/* Trophy or Warning */}
      {passed ? (
        <>
          <Trophy3D />
          <Confetti />
        </>
      ) : (
        <mesh position={[0, 0, 0]}>
          <octahedronGeometry args={[1.5, 0]} />
          <meshStandardMaterial 
            color="#ef4444" 
            emissive="#ef4444"
            emissiveIntensity={0.3}
          />
        </mesh>
      )}

      {/* Score Display */}
      <ScoreBar3D score={score} requiredScore={requiredScore} position={[0, -1.5, 0]} />

      {/* Stats */}
      <Text
        position={[-2, -2.5, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Correct: {correctAnswers}/{totalEmails}
      </Text>
      <Text
        position={[2, -2.5, 0]}
        fontSize={0.2}
        color="#6366f1"
        anchorX="center"
        anchorY="middle"
      >
        XP: +{xpEarned}
      </Text>

      {/* Buttons */}
      <Button3D
        position={[-3, -3.5, 0]}
        label="Retry"
        onClick={onRetry}
        variant="outline"
      />
      {passed && !isLastLevel && (
        <Button3D
          position={[0, -3.5, 0]}
          label="Next Level"
          onClick={onNextLevel}
          variant="success"
        />
      )}
      {passed && isLastLevel && (
        <Text
          position={[0, -3.5, 0]}
          fontSize={0.25}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          🏆 All Levels Complete!
        </Text>
      )}
      <Button3D
        position={[3, -3.5, 0]}
        label="Level Select"
        onClick={onLevelSelect}
        variant="outline"
      />

      <OrbitControls enableZoom={true} enablePan={false} minDistance={8} maxDistance={15} />
    </>
  );
}

interface LevelComplete3DProps {
  levelNumber: number;
  score: number;
  requiredScore: number;
  xpEarned: number;
  correctAnswers: number;
  totalEmails: number;
  onNextLevel: () => void;
  onRetry: () => void;
  onLevelSelect: () => void;
  isLastLevel: boolean;
}

export default function LevelComplete3D(props: LevelComplete3DProps) {
  const passed = props.score >= props.requiredScore;

  return (
    <div className="w-full h-screen fixed inset-0 z-50 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        <Suspense fallback={null}>
          <LevelCompleteScene {...props} passed={passed} />
        </Suspense>
      </Canvas>
    </div>
  );
}

