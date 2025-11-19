import { useState, useEffect, useRef, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Html, Text } from "@react-three/drei";
import * as THREE from "three";
import { LawImpact } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Volume2, VolumeX, Scale, Users, Shield } from "lucide-react";
import { useVoice } from "../../phishing-detective/hooks/useVoice";
import VoiceControls from "../../phishing-detective/components/VoiceControls";

interface CharacterExplanation3DProps {
  lawText: string;
  impact: LawImpact;
  onNext?: () => void;
  onBack?: () => void;
}

function Character3D({ position, rotation }: { position: [number, number, number]; rotation: number }) {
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
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 1.2, 16]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      
      {/* Head */}
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      
      {/* Arms */}
      <mesh position={[-0.6, 0.2, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.15, 0.6, 0.15]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      <mesh position={[0.6, 0.2, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[0.15, 0.6, 0.15]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      
      {/* Scale of Justice in hand */}
      <group position={[0.7, 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.2, 0.02, 0.02]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[-0.08, 0.2, 0]}>
          <coneGeometry args={[0.05, 0.1, 6]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        <mesh position={[0.08, 0.2, 0]}>
          <coneGeometry args={[0.05, 0.1, 6]} />
          <meshStandardMaterial color="#fbbf24" />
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

      {/* Character */}
      <Suspense fallback={null}>
        <Character3D position={[0, -1, 0]} rotation={0} />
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
                color="#10b981"
                emissive="#10b981"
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

export default function CharacterExplanation3D({ 
  lawText, 
  impact, 
  onNext,
  onBack 
}: CharacterExplanation3DProps) {
  const [currentSection, setCurrentSection] = useState<"realLife" | "ethical" | "digitalRights">("realLife");
  const { speak, stopSpeaking, isSpeaking } = useVoice({ enabled: true });

  // Auto-read current section when it changes
  useEffect(() => {
    stopSpeaking();
    const text = getCurrentSectionText();
    if (text) {
      setTimeout(() => {
        speak(text, {
          useFemaleVoice: true,
          rate: 0.9,
          pitch: 1.1
        });
      }, 500);
    }
  }, [currentSection, lawText]);

  const getCurrentSectionText = () => {
    switch (currentSection) {
      case "realLife":
        return `Real-life impact: ${impact.realLifeImpact}`;
      case "ethical":
        return `Ethical considerations: ${impact.ethicalConsiderations}`;
      case "digitalRights":
        return `Digital rights effects: ${impact.digitalRightsEffects}`;
      default:
        return "";
    }
  };

  const fullExplanationText = `Let me explain the impact of this law: ${lawText}. Real-life impact: ${impact.realLifeImpact}. Ethical considerations: ${impact.ethicalConsiderations}. Digital rights effects: ${impact.digitalRightsEffects}.`;

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900">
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
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center">
                <Scale className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Law Impact Analysis</h1>
                <p className="text-xs text-slate-400">Understanding legislation effects</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 container mx-auto px-4 py-6 overflow-y-auto">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Law Input Display */}
            <div className="lg:col-span-1">
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700 sticky top-6">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Proposed Law</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700">
                    <p className="text-slate-200 text-sm leading-relaxed">{lawText}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Impact Analysis */}
            <div className="lg:col-span-2 space-y-6">
              {/* Section Navigation */}
              <div className="flex gap-2">
                <Button
                  variant={currentSection === "realLife" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentSection("realLife")}
                  className={currentSection === "realLife" ? "bg-green-600 hover:bg-green-700" : "border-slate-700 text-slate-300"}
                >
                  <Users className="h-4 w-4 mr-2" />
                  Real-Life Impact
                </Button>
                <Button
                  variant={currentSection === "ethical" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentSection("ethical")}
                  className={currentSection === "ethical" ? "bg-green-600 hover:bg-green-700" : "border-slate-700 text-slate-300"}
                >
                  <Scale className="h-4 w-4 mr-2" />
                  Ethical Considerations
                </Button>
                <Button
                  variant={currentSection === "digitalRights" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentSection("digitalRights")}
                  className={currentSection === "digitalRights" ? "bg-green-600 hover:bg-green-700" : "border-slate-700 text-slate-300"}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Digital Rights
                </Button>
              </div>

              {/* Current Section Content */}
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    {currentSection === "realLife" && <Users className="h-5 w-5 text-green-400" />}
                    {currentSection === "ethical" && <Scale className="h-5 w-5 text-green-400" />}
                    {currentSection === "digitalRights" && <Shield className="h-5 w-5 text-green-400" />}
                    {currentSection === "realLife" && "Real-Life Impact"}
                    {currentSection === "ethical" && "Ethical Considerations"}
                    {currentSection === "digitalRights" && "Digital Rights Effects"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                      {currentSection === "realLife" && impact.realLifeImpact}
                      {currentSection === "ethical" && impact.ethicalConsiderations}
                      {currentSection === "digitalRights" && impact.digitalRightsEffects}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* All Sections Summary */}
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white text-lg">Complete Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-4 w-4 text-green-400" />
                      <h4 className="font-semibold text-white text-sm">Real-Life Impact</h4>
                    </div>
                    <p className="text-slate-300 text-sm line-clamp-3">{impact.realLifeImpact}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Scale className="h-4 w-4 text-green-400" />
                      <h4 className="font-semibold text-white text-sm">Ethical Considerations</h4>
                    </div>
                    <p className="text-slate-300 text-sm line-clamp-3">{impact.ethicalConsiderations}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="h-4 w-4 text-green-400" />
                      <h4 className="font-semibold text-white text-sm">Digital Rights Effects</h4>
                    </div>
                    <p className="text-slate-300 text-sm line-clamp-3">{impact.digitalRightsEffects}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              {onNext && (
                <div className="flex gap-3">
                  <Button
                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                    onClick={onNext}
                  >
                    Analyze Another Law
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

