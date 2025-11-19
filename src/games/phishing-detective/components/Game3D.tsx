import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Text, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { PhishingEmail, GameLevel } from "../types";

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
        scale={hovered && !disabled ? 1.1 : 1}
      >
        <boxGeometry args={[2, 0.6, 0.2]} />
        <meshStandardMaterial 
          color={getColor()} 
          metalness={0.7} 
          roughness={0.3}
          emissive={getColor()}
          emissiveIntensity={hovered && !disabled ? 0.5 : 0.2}
        />
      </mesh>
      <Text
        position={[0, 0, 0.15]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        {label}
      </Text>
    </group>
  );
}

// 3D Email Card
function EmailCard3D({ email, position, onSelect }: { 
  email: PhishingEmail; 
  position: [number, number, number];
  onSelect: (isPhishing: boolean) => void;
}) {
  const cardRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (cardRef.current) {
      cardRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      cardRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  const color = email.isPhishing ? "#ef4444" : "#22c55e";

  return (
    <group ref={cardRef} position={position}>
      {/* Email Envelope */}
      <mesh
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.05 : 1}
      >
        <boxGeometry args={[4, 3, 0.3]} />
        <meshStandardMaterial 
          color={color} 
          metalness={0.8} 
          roughness={0.2}
          emissive={color}
          emissiveIntensity={hovered ? 0.4 : 0.2}
        />
      </mesh>

      {/* Email Flap */}
      <mesh position={[0, 1.5, 0.2]} rotation={[Math.PI / 8, 0, 0]}>
        <boxGeometry args={[4, 0.8, 0.1]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Email Content - 3D Text */}
      <Text
        position={[0, 0.5, 0.2]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="top"
        maxWidth={3.5}
      >
        {email.subject}
      </Text>

      <Text
        position={[0, 0.2, 0.2]}
        fontSize={0.1}
        color="#a5b4fc"
        anchorX="center"
        anchorY="top"
      >
        {email.from}
      </Text>

      {/* Action Buttons */}
      <Button3D
        position={[-1.2, -1, 0.2]}
        label="Legitimate"
        onClick={() => onSelect(false)}
        variant="success"
      />
      <Button3D
        position={[1.2, -1, 0.2]}
        label="Phishing"
        onClick={() => onSelect(true)}
        variant="danger"
      />
    </group>
  );
}

// 3D Level Cube
function LevelCube3D({ 
  level, 
  position,
  isCompleted,
  isLocked,
  onSelect 
}: { 
  level: GameLevel; 
  position: [number, number, number];
  isCompleted: boolean;
  isLocked: boolean;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={() => !isLocked && onSelect()}
        onPointerOver={() => !isLocked && setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered && !isLocked ? 1.2 : 1}
      >
        <boxGeometry args={[0.8, 0.8, 0.8]} />
        <meshStandardMaterial 
          color={isLocked ? "#64748b" : isCompleted ? "#fbbf24" : "#6366f1"}
          metalness={0.7}
          roughness={0.3}
          emissive={isLocked ? "#64748b" : isCompleted ? "#fbbf24" : "#6366f1"}
          emissiveIntensity={hovered && !isLocked ? 0.5 : 0.2}
        />
      </mesh>
      <Text
        position={[0, 0, 0.45]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {level.levelNumber}
      </Text>
    </group>
  );
}

// 3D Level Selector
function LevelSelector3D({ 
  levels, 
  completedLevels, 
  onSelectLevel 
}: { 
  levels: GameLevel[]; 
  completedLevels: number[];
  onSelectLevel: (level: GameLevel) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  const visibleLevels = levels.slice(0, 20); // Show first 20 levels in 3D

  return (
    <group ref={groupRef}>
      <Text
        position={[0, 4, 0]}
        fontSize={0.5}
        color="#6366f1"
        anchorX="center"
        anchorY="middle"
      >
        Select Level
      </Text>

      {visibleLevels.map((level, index) => {
        const angle = (index / visibleLevels.length) * Math.PI * 2;
        const radius = 4;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.floor(index / 10) * 1.5 - 0.75;
        const isCompleted = completedLevels.includes(level.levelNumber);
        const isLocked = !level.unlocked;

        return (
          <LevelCube3D
            key={level.id}
            level={level}
            position={[x, y, z]}
            isCompleted={isCompleted}
            isLocked={isLocked}
            onSelect={() => onSelectLevel(level)}
          />
        );
      })}
    </group>
  );
}

// 3D Assessment Question
function Question3D({ 
  question, 
  options, 
  questionNumber, 
  totalQuestions,
  onAnswer 
}: { 
  question: string; 
  options: { value: string; label: string; isCorrect: boolean }[];
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (value: string) => void;
}) {
  const cardRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (cardRef.current) {
      cardRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
      cardRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group>
      {/* Question Card */}
      <mesh ref={cardRef}>
        <boxGeometry args={[6, 4, 0.3]} />
        <meshStandardMaterial 
          color="#6366f1" 
          metalness={0.5} 
          roughness={0.5}
        />
      </mesh>

      {/* Question Text */}
      <Text
        position={[0, 1.5, 0.2]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="top"
        maxWidth={5}
      >
        {question}
      </Text>

      {/* Question Number */}
      <Text
        position={[-2.8, 1.8, 0.2]}
        fontSize={0.15}
        color="#a5b4fc"
        anchorX="left"
        anchorY="top"
      >
        Question {questionNumber} of {totalQuestions}
      </Text>

      {/* Options */}
      {options.map((option, index) => (
        <group key={option.value} position={[-2 + (index % 2) * 4, -0.5 - Math.floor(index / 2) * 0.8, 0.2]}>
          <mesh onClick={() => onAnswer(option.value)}>
            <boxGeometry args={[1.8, 0.5, 0.1]} />
            <meshStandardMaterial 
              color={option.isCorrect ? "#22c55e" : "#64748b"}
              emissive={option.isCorrect ? "#22c55e" : "#64748b"}
              emissiveIntensity={0.3}
            />
          </mesh>
          <Text
            position={[0, 0, 0.06]}
            fontSize={0.12}
            color="white"
            anchorX="center"
            anchorY="middle"
            maxWidth={1.6}
          >
            {option.label}
          </Text>
        </group>
      ))}
    </group>
  );
}

// 3D HUD
function HUD3D({ level, emailIndex, totalEmails, score }: {
  level: number;
  emailIndex: number;
  totalEmails: number;
  score: number;
}) {
  return (
    <group position={[0, 3.5, -4]}>
      {/* Level Display */}
      <Text
        position={[-4, 0, 0]}
        fontSize={0.3}
        color="#6366f1"
        anchorX="left"
        anchorY="middle"
      >
        Level {level}
      </Text>

      {/* Progress */}
      <Text
        position={[0, 0, 0]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {emailIndex + 1} / {totalEmails}
      </Text>

      {/* Score */}
      <Text
        position={[4, 0, 0]}
        fontSize={0.3}
        color="#22c55e"
        anchorX="right"
        anchorY="middle"
      >
        Score: {score}%
      </Text>
    </group>
  );
}

// Main 3D Scene
function Scene3D({ 
  mode,
  email,
  level,
  onEmailSelect,
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  levels,
  completedLevels,
  onLevelSelect,
  currentLevel,
  emailIndex,
  score,
}: {
  mode: "level-select" | "game" | "assessment" | "intro";
  email?: PhishingEmail;
  level?: number;
  onEmailSelect?: (isPhishing: boolean) => void;
  question?: string;
  questionNumber?: number;
  totalQuestions?: number;
  options?: { value: string; label: string; isCorrect: boolean }[];
  onAnswer?: (value: string) => void;
  levels?: GameLevel[];
  completedLevels?: number[];
  onLevelSelect?: (level: GameLevel) => void;
  currentLevel?: GameLevel;
  emailIndex?: number;
  score?: number;
}) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#6366f1" />
      <directionalLight position={[0, 10, 0]} intensity={0.8} />

      {mode === "intro" && (
        <group>
          <Text
            position={[0, 2, 0]}
            fontSize={0.8}
            color="#6366f1"
            anchorX="center"
            anchorY="middle"
          >
            Phishing Detective
          </Text>
          <Text
            position={[0, 1, 0]}
            fontSize={[0.3, 0.3, 0.3]}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            Master 50 Levels of Phishing Detection
          </Text>
        </group>
      )}

      {mode === "level-select" && levels && completedLevels && onLevelSelect && (
        <LevelSelector3D 
          levels={levels} 
          completedLevels={completedLevels} 
          onSelectLevel={onLevelSelect}
        />
      )}

      {mode === "game" && email && onEmailSelect && currentLevel && (
        <>
          <HUD3D 
            level={currentLevel.levelNumber} 
            emailIndex={emailIndex || 0} 
            totalEmails={currentLevel.emails.length}
            score={score || 0}
          />
          <EmailCard3D 
            email={email} 
            position={[0, 0, 0]} 
            onSelect={onEmailSelect}
          />
        </>
      )}

      {mode === "assessment" && question && onAnswer && (
        <Question3D
          question={question}
          options={[]}
          questionNumber={questionNumber || 1}
          totalQuestions={totalQuestions || 1}
          onAnswer={onAnswer}
        />
      )}

      <OrbitControls enableZoom={true} enablePan={false} />
    </>
  );
}

interface Game3DProps {
  mode: "level-select" | "game" | "assessment" | "intro";
  email?: PhishingEmail;
  level?: number;
  onEmailSelect?: (isPhishing: boolean) => void;
  question?: string;
  questionNumber?: number;
  totalQuestions?: number;
  options?: { value: string; label: string; isCorrect: boolean }[];
  onAnswer?: (value: string) => void;
  levels?: GameLevel[];
  completedLevels?: number[];
  onLevelSelect?: (level: GameLevel) => void;
  currentLevel?: GameLevel;
  emailIndex?: number;
  score?: number;
}

export default function Game3D(props: Game3DProps) {
  return (
    <div className="w-full h-screen fixed inset-0 z-50 bg-black">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
        <Suspense fallback={null}>
          <Scene3D {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}

