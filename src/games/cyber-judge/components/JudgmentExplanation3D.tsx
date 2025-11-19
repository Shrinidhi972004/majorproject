import { useState, useEffect, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { LegalCase } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowRight, Gavel, CheckCircle2, XCircle, Scale, BookOpen } from "lucide-react";
import { useVoice } from "../../phishing-detective/hooks/useVoice";
import VoiceControls from "../../phishing-detective/components/VoiceControls";

interface JudgmentExplanation3DProps {
  legalCase: LegalCase;
  userVerdict: "guilty" | "not-guilty";
  onNextCase?: () => void;
  onBack?: () => void;
}

function JudgeCharacter3D({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      meshRef.current.rotation.y = rotation + Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={position} rotation={[0, rotation, 0]}>
      {/* Robe body */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 1.5, 16]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
      
      {/* Head */}
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      
      {/* Gavel in hand */}
      <group position={[0.6, 0.3, 0]} rotation={[0, 0, -0.3]}>
        <mesh>
          <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
          <meshStandardMaterial color="#8b7355" />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.12, 0.08, 0.12]} />
          <meshStandardMaterial color="#8b7355" />
        </mesh>
      </group>
    </group>
  );
}

function Scene3D() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 8]} fov={50} />
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, -10]} angle={0.3} penumbra={1} intensity={0.5} />
      <directionalLight position={[0, 5, 5]} intensity={0.5} />

      {/* Judge Character */}
      <Suspense fallback={null}>
        <JudgeCharacter3D position={[0, -1, 0]} rotation={0} />
      </Suspense>

      {/* Floating legal documents in background */}
      <group>
        {Array.from({ length: 6 }).map((_, i) => {
          const angle = (i / 6) * Math.PI * 2;
          const radius = 4;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const y = Math.sin(i * 0.7) * 2;
          
          return (
            <mesh key={i} position={[x, y, z]} rotation={[0, angle, 0]}>
              <boxGeometry args={[0.6, 0.9, 0.08]} />
              <meshStandardMaterial 
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={0.2}
                transparent
                opacity={0.6}
              />
            </mesh>
          );
        })}
      </group>

      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        autoRotate={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.8}
      />
    </>
  );
}

export default function JudgmentExplanation3D({ 
  legalCase, 
  userVerdict,
  onNextCase,
  onBack 
}: JudgmentExplanation3DProps) {
  const isCorrect = userVerdict === legalCase.correctVerdict;
  const { speak, stopSpeaking } = useVoice({ enabled: true });

  // Auto-read explanation when component mounts
  useEffect(() => {
    stopSpeaking();
    const explanationText = `Your judgment is ${isCorrect ? 'correct' : 'incorrect'}. ${legalCase.reasoning}${legalCase.legalPrecedent ? ` Legal precedent: ${legalCase.legalPrecedent}` : ''}`;
    
    setTimeout(() => {
      speak(explanationText, {
        useFemaleVoice: true,
        rate: 0.9,
        pitch: 1.1
      });
    }, 500);
  }, []);

  const fullExplanationText = `Your judgment is ${isCorrect ? 'correct' : 'incorrect'}. ${legalCase.reasoning}${legalCase.legalPrecedent ? ` Legal precedent: ${legalCase.legalPrecedent}` : ''}`;

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-900 via-amber-900/20 to-slate-900">
      {/* 3D Scene */}
      <div className="absolute inset-0">
        <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Scene3D />
          </Suspense>
        </Canvas>
      </div>

      {/* Voice Controls */}
      <VoiceControls textToRead={fullExplanationText} enabled={true} />

      {/* Content Overlay */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {/* Header */}
        <div className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 p-4">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <Button 
                  variant="ghost" 
                  onClick={onBack}
                  className="text-slate-300 hover:bg-slate-800"
                >
                  <ArrowRight className="h-4 w-4 mr-2 rotate-180" />
                  Back
                </Button>
              )}
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center">
                <Gavel className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Expert Analysis</h1>
                <p className="text-xs text-slate-400">Judgment feedback</p>
              </div>
            </div>
            <Badge 
              variant="outline" 
              className={isCorrect ? "bg-green-900/30 border-green-600/50 text-green-400" : "bg-red-900/30 border-red-600/50 text-red-400"}
            >
              {isCorrect ? "Correct" : "Incorrect"}
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 container mx-auto px-4 py-6 overflow-y-auto">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Result Alert */}
            <Alert className={isCorrect ? "bg-green-950/50 border-green-500/50" : "bg-red-950/50 border-red-500/50"}>
              {isCorrect ? (
                <CheckCircle2 className="h-4 w-4 text-green-400" />
              ) : (
                <XCircle className="h-4 w-4 text-red-400" />
              )}
              <AlertDescription className={isCorrect ? "text-green-200" : "text-red-200"}>
                <div className="font-semibold mb-2 text-lg">
                  {isCorrect ? "✓ Correct Judgment!" : "✗ Incorrect Judgment"}
                </div>
                <div className="text-sm">
                  {isCorrect 
                    ? "Your judgment aligns with the correct legal approach. Well done!"
                    : "Your judgment does not match the correct legal approach. Let's review the proper reasoning below."}
                </div>
              </AlertDescription>
            </Alert>

            {/* Case Summary */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Scale className="h-5 w-5 text-amber-400" />
                  Case: {legalCase.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <span className="text-slate-400">Your Verdict:</span>
                    <Badge variant={userVerdict === "guilty" ? "destructive" : "default"} className={userVerdict === "guilty" ? "bg-red-600" : "bg-green-600"}>
                      {userVerdict === "guilty" ? "Guilty" : "Not Guilty"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-slate-400">Correct Verdict:</span>
                    <Badge variant={legalCase.correctVerdict === "guilty" ? "destructive" : "default"} className={legalCase.correctVerdict === "guilty" ? "bg-red-600" : "bg-green-600"}>
                      {legalCase.correctVerdict === "guilty" ? "Guilty" : "Not Guilty"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Legal Reasoning */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-amber-400" />
                  Legal Reasoning & Correct Approach
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-invert max-w-none">
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line mb-4">
                    {legalCase.reasoning}
                  </p>
                  {legalCase.legalPrecedent && (
                    <div className="mt-4 p-4 rounded-lg bg-amber-900/20 border border-amber-700/50">
                      <h4 className="font-semibold text-amber-300 mb-2">Legal Precedent:</h4>
                      <p className="text-slate-300 text-sm">{legalCase.legalPrecedent}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {onNextCase && (
                <Button
                  className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800"
                  onClick={onNextCase}
                >
                  Next Case
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

