import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";
import { AssessmentQuestion } from "../types";

// Question Card 3D
function QuestionCard({ question, questionNumber, totalQuestions }: { 
  question: AssessmentQuestion; 
  questionNumber: number;
  totalQuestions: number;
}) {
  const cardRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (cardRef.current) {
      cardRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      cardRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group>
      {/* Card Base */}
      <mesh ref={cardRef}>
        <boxGeometry args={[4, 3, 0.2]} />
        <meshStandardMaterial 
          color="#6366f1" 
          metalness={0.5} 
          roughness={0.5}
        />
      </mesh>

      {/* Question Text - Using Html instead of Text for better compatibility */}
      <Html
        position={[0, 1, 0.15]}
        center
        transform
        style={{
          pointerEvents: "none",
          width: "300px",
        }}
      >
        <div className="text-white text-sm font-semibold text-center">
          {question.question}
        </div>
      </Html>

      {/* Question Number */}
      <Html
        position={[-1.8, 1.3, 0.15]}
        center
        transform
        style={{
          pointerEvents: "none",
        }}
      >
        <div className="text-purple-300 text-xs">
          Question {questionNumber} of {totalQuestions}
        </div>
      </Html>

      {/* Options Indicators */}
      {question.options.map((option, index) => (
        <mesh
          key={option.value}
          position={[-1.5 + (index % 2) * 3, -0.5 - Math.floor(index / 2) * 0.6, 0.15]}
        >
          <boxGeometry args={[1.2, 0.4, 0.05]} />
          <meshStandardMaterial 
            color={option.isCorrect ? "#22c55e" : "#64748b"}
            emissive={option.isCorrect ? "#22c55e" : "#64748b"}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

// Progress Indicator
function ProgressIndicator({ current, total }: { current: number; total: number }) {
  const progress = current / total;

  return (
    <group position={[0, -3, 0]}>
      <mesh>
        <boxGeometry args={[4, 0.2, 0.1]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-2 + progress * 2, 0, 0.05]}>
        <boxGeometry args={[progress * 4, 0.2, 0.1]} />
        <meshStandardMaterial color="#6366f1" />
      </mesh>
    </group>
  );
}

// Main Scene
function Scene({ question, questionNumber, totalQuestions }: { 
  question: AssessmentQuestion; 
  questionNumber: number;
  totalQuestions: number;
}) {
  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, -5, -5]} intensity={0.5} />
      <directionalLight position={[0, 5, 0]} intensity={0.8} />

      <QuestionCard 
        question={question} 
        questionNumber={questionNumber}
        totalQuestions={totalQuestions}
      />
      
      <ProgressIndicator current={questionNumber} total={totalQuestions} />

      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

interface Assessment3DProps {
  question: AssessmentQuestion;
  questionNumber: number;
  totalQuestions: number;
}

export default function Assessment3D({ question, questionNumber, totalQuestions }: Assessment3DProps) {
  return (
    <div className="w-full h-96 rounded-lg overflow-hidden bg-gradient-to-br from-indigo-900/20 to-indigo-600/10 border border-border">
      <Canvas 
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene 
            question={question} 
            questionNumber={questionNumber}
            totalQuestions={totalQuestions}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

