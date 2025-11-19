import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, PerspectiveCamera } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { PhishingEmail, GameLevel, AssessmentQuestion } from "../types";

// 3D Interactive Button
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
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = disabled ? 'not-allowed' : 'pointer';
          if (!disabled) setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'default';
          setHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) {
            onClick();
          }
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
        scale={hovered && !disabled ? 1.15 : 1}
        renderOrder={2}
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
        position={[0, 0, 0.25]}
        fontSize={0.18}
        color="white"
        anchorX="center"
        anchorY="middle"
        renderOrder={3}
      >
        {label}
      </Text>
    </group>
  );
}

// 3D Email Display
function Email3D({ email, onSelect }: { email: PhishingEmail; onSelect: (isPhishing: boolean) => void }) {
  const emailRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (emailRef.current) {
      emailRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      emailRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.15;
    }
  });

  const color = email.isPhishing ? "#ef4444" : "#22c55e";

  return (
    <group ref={emailRef}>
      {/* Email Envelope */}
      <mesh
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.05 : 1}
      >
        <boxGeometry args={[5, 4, 0.4]} />
        <meshStandardMaterial 
          color={color} 
          metalness={0.9} 
          roughness={0.1}
          emissive={color}
          emissiveIntensity={hovered ? 0.5 : 0.3}
        />
      </mesh>

      {/* Email Flap */}
      <mesh position={[0, 2, 0.25]} rotation={[Math.PI / 6, 0, 0]}>
        <boxGeometry args={[5, 1, 0.15]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Email Content - 3D Text */}
      <Text
        position={[0, 1, 0.25]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="top"
        maxWidth={4.5}
      >
        {email.subject}
      </Text>

      <Text
        position={[0, 0.5, 0.25]}
        fontSize={0.12}
        color="#cbd5e1"
        anchorX="center"
        anchorY="top"
        maxWidth={4.5}
      >
        From: {email.from}
      </Text>

      <Text
        position={[0, -0.5, 0.25]}
        fontSize={0.1}
        color="#94a3b8"
        anchorX="center"
        anchorY="top"
        maxWidth={4.5}
      >
        {email.body.substring(0, 100)}...
      </Text>

      {/* Action Buttons */}
      <Button3D
        position={[-1.5, -2, 0.25]}
        label="Legitimate"
        onClick={() => onSelect(false)}
        variant="success"
      />
      <Button3D
        position={[1.5, -2, 0.25]}
        label="Phishing"
        onClick={() => onSelect(true)}
        variant="danger"
      />
    </group>
  );
}

// 3D Question Card
function QuestionCard3D({ 
  question, 
  options, 
  questionNumber, 
  totalQuestions,
  onAnswer,
  selectedAnswer
}: { 
  question: string; 
  options: { value: string; label: string; isCorrect: boolean }[];
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (value: string) => void;
  selectedAnswer?: string;
}) {
  const cardRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (cardRef.current) {
      // Very subtle animation to prevent flickering
      cardRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.02;
    }
  });

  return (
    <group>
      {/* Question Card Base - positioned behind everything, non-interactive */}
      <mesh 
        ref={cardRef} 
        position={[0, 0, -0.3]}
        raycast={() => null}
      >
        <boxGeometry args={[7, 5, 0.4]} />
        <meshStandardMaterial 
          color="#6366f1" 
          metalness={0.6} 
          roughness={0.4}
          emissive="#6366f1"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Question Number - in front */}
      <Text
        position={[-3.2, 2.2, 0.5]}
        fontSize={0.2}
        color="#a5b4fc"
        anchorX="left"
        anchorY="top"
      >
        Question {questionNumber} / {totalQuestions}
      </Text>

      {/* Question Text - in front with better positioning */}
      <Text
        position={[0, 1.5, 0.5]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="top"
        maxWidth={6}
      >
        {question}
      </Text>

      {/* Options as 3D Buttons - positioned in front */}
      {options.map((option, index) => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        const isSelected = selectedAnswer === option.value;
        return (
          <Button3D
            key={option.value}
            position={[-2.5 + col * 5, -0.5 - row * 1, 0.5]}
            label={option.label}
            onClick={() => onAnswer(option.value)}
            variant={isSelected ? "success" : "outline"}
            disabled={!!selectedAnswer}
          />
        );
      })}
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
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0]) * 0.15;
    }
  });

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={() => !isLocked && onSelect()}
        onPointerOver={() => !isLocked && setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered && !isLocked ? 1.3 : 1}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={isLocked ? "#64748b" : isCompleted ? "#fbbf24" : "#6366f1"}
          metalness={0.8}
          roughness={0.2}
          emissive={isLocked ? "#64748b" : isCompleted ? "#fbbf24" : "#6366f1"}
          emissiveIntensity={hovered && !isLocked ? 0.6 : 0.3}
        />
      </mesh>
      <Text
        position={[0, 0, 0.55]}
        fontSize={0.25}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {level.levelNumber}
      </Text>
      {isCompleted && (
        <Text
          position={[0, -0.7, 0.55]}
          fontSize={0.15}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          ✓
        </Text>
      )}
    </group>
  );
}

// 3D Level Selector Scene
function LevelSelectScene({ 
  levels, 
  completedLevels, 
  onSelectLevel,
  onBack 
}: { 
  levels: GameLevel[]; 
  completedLevels: number[];
  onSelectLevel: (level: GameLevel) => void;
  onBack: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    }
  });

  const visibleLevels = levels.slice(0, 20);

  return (
    <group ref={groupRef}>
      <Text
        position={[0, 5, 0]}
        fontSize={0.8}
        color="#6366f1"
        anchorX="center"
        anchorY="middle"
      >
        Select Your Level
      </Text>

      <Text
        position={[0, 4, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Click on a level cube to start
      </Text>

      {visibleLevels.map((level, index) => {
        const angle = (index / visibleLevels.length) * Math.PI * 2;
        const radius = 5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.floor(index / 10) * 2 - 1;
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

      <Button3D
        position={[0, -4, 0]}
        label="Back"
        onClick={onBack}
        variant="outline"
      />
    </group>
  );
}

// 3D Game Scene
function GameScene({ 
  email, 
  level,
  emailIndex,
  totalEmails,
  score,
  onSelect 
}: { 
  email: PhishingEmail; 
  level: number;
  emailIndex: number;
  totalEmails: number;
  score: number;
  onSelect: (isPhishing: boolean) => void;
}) {
  return (
    <group>
      {/* HUD Elements */}
      <Text
        position={[-6, 4, -5]}
        fontSize={0.4}
        color="#6366f1"
        anchorX="left"
        anchorY="middle"
      >
        Level {level}
      </Text>

      <Text
        position={[0, 4, -5]}
        fontSize={0.35}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Email {emailIndex + 1} of {totalEmails}
      </Text>

      <Text
        position={[6, 4, -5]}
        fontSize={0.4}
        color="#22c55e"
        anchorX="right"
        anchorY="middle"
      >
        Score: {score}%
      </Text>

      {/* Email Display */}
      <Email3D email={email} onSelect={onSelect} />
    </group>
  );
}

// 3D Assessment Scene
function AssessmentScene({
  question,
  options,
  questionNumber,
  totalQuestions,
  onAnswer,
  onBack,
  onSubmit,
  selectedAnswer
}: {
  question: string;
  options: { value: string; label: string; isCorrect: boolean }[];
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (value: string) => void;
  onBack?: () => void;
  onSubmit?: () => void;
  selectedAnswer?: string;
}) {
  return (
    <group>
      <QuestionCard3D
        question={question}
        options={options}
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
        onAnswer={onAnswer}
        selectedAnswer={selectedAnswer}
      />
      
      <group position={[0, -3.5, 0]}>
        {onBack && (
          <Button3D
            position={[-3, 0, 0]}
            label="Back"
            onClick={onBack}
            variant="outline"
          />
        )}
        
        {selectedAnswer && onSubmit && (
          <Button3D
            position={[3, 0, 0]}
            label={questionNumber === totalQuestions ? "Submit" : "Next Question"}
            onClick={onSubmit}
            variant="default"
          />
        )}
      </group>
    </group>
  );
}

// 3D Intro Scene
function IntroScene({ onStart, onBack }: { onStart: () => void; onBack?: () => void }) {
  const shieldRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (shieldRef.current) {
      shieldRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      shieldRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <group>
      <Text
        position={[0, 3, 0]}
        fontSize={1}
        color="#6366f1"
        anchorX="center"
        anchorY="middle"
      >
        Phishing Detective
      </Text>

      <Text
        position={[0, 2, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        Master 50 Levels of Phishing Detection
      </Text>

      {/* 3D Shield */}
      <group ref={shieldRef} position={[0, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[1.5, 1.8, 0.4, 32]} />
          <meshStandardMaterial color="#a855f7" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.2, 1.2, 0.15]} />
          <meshStandardMaterial color="#9333ea" />
        </mesh>
      </group>

      <Button3D
        position={[0, -2.5, 0]}
        label="Begin Pre-Assessment"
        onClick={onStart}
        variant="default"
      />
      
      {onBack && (
        <Button3D
          position={[0, -3.5, 0]}
          label="Back to Dashboard"
          onClick={onBack}
          variant="outline"
        />
      )}
    </group>
  );
}

// Main 3D Scene Controller
function Scene3D({ 
  mode,
  email,
  level,
  emailIndex,
  totalEmails,
  score,
  onEmailSelect,
  question,
  options,
  questionNumber,
  totalQuestions,
  onAnswer,
  levels,
  completedLevels,
  onLevelSelect,
  onBack,
  onSubmit,
  onStartAssessment,
  selectedAnswer
}: {
  mode: "intro" | "level-select" | "game" | "assessment";
  email?: PhishingEmail;
  level?: number;
  emailIndex?: number;
  totalEmails?: number;
  score?: number;
  onEmailSelect?: (isPhishing: boolean) => void;
  question?: string;
  options?: { value: string; label: string; isCorrect: boolean }[];
  questionNumber?: number;
  totalQuestions?: number;
  onAnswer?: (value: string) => void;
  levels?: GameLevel[];
  completedLevels?: number[];
  onLevelSelect?: (level: GameLevel) => void;
  onBack?: () => void;
  onSubmit?: () => void;
  onStartAssessment?: () => void;
  selectedAnswer?: string;
}) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[10, 10, 10]} intensity={1.2} />
      <pointLight position={[-10, -10, -10]} intensity={0.6} color="#6366f1" />
      <directionalLight position={[0, 10, 0]} intensity={1} />

      {mode === "intro" && onStartAssessment && (
        <IntroScene onStart={onStartAssessment} onBack={onBack} />
      )}

      {mode === "level-select" && levels && completedLevels && onLevelSelect && onBack && (
        <LevelSelectScene
          levels={levels}
          completedLevels={completedLevels}
          onSelectLevel={onLevelSelect}
          onBack={onBack}
        />
      )}

      {mode === "game" && email && level !== undefined && emailIndex !== undefined && totalEmails !== undefined && score !== undefined && onEmailSelect && (
        <GameScene
          email={email}
          level={level}
          emailIndex={emailIndex}
          totalEmails={totalEmails}
          score={score}
          onSelect={onEmailSelect}
        />
      )}

      {mode === "assessment" && question && options && questionNumber && totalQuestions && onAnswer && (
        <AssessmentScene
          question={question}
          options={options}
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          onAnswer={onAnswer}
          onBack={onBack}
          onSubmit={onSubmit}
          selectedAnswer={selectedAnswer}
        />
      )}

      <OrbitControls 
        enableZoom={true} 
        enablePan={false} 
        minDistance={5} 
        maxDistance={15}
        enableRotate={mode !== "assessment"}
      />
    </>
  );
}

interface FullGame3DProps {
  mode: "intro" | "level-select" | "game" | "assessment";
  email?: PhishingEmail;
  level?: number;
  emailIndex?: number;
  totalEmails?: number;
  score?: number;
  onEmailSelect?: (isPhishing: boolean) => void;
  question?: string;
  options?: { value: string; label: string; isCorrect: boolean }[];
  questionNumber?: number;
  totalQuestions?: number;
  onAnswer?: (value: string) => void;
  levels?: GameLevel[];
  completedLevels?: number[];
  onLevelSelect?: (level: GameLevel) => void;
  onBack?: () => void;
  onSubmit?: () => void;
  onStartAssessment?: () => void;
  selectedAnswer?: string;
}

export default function FullGame3D(props: FullGame3DProps) {
  return (
    <div className="w-full h-screen fixed inset-0 z-50 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
        <Suspense fallback={null}>
          <Scene3D {...props} selectedAnswer={props.selectedAnswer} />
        </Suspense>
      </Canvas>
    </div>
  );
}

