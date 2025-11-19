import { useState } from "react";
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { LegalCase } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Gavel, CheckCircle2, XCircle } from "lucide-react";

interface JudgmentInterface3DProps {
  legalCase: LegalCase;
  onJudgment: (verdict: "guilty" | "not-guilty") => void;
  onBack?: () => void;
}

function CourtroomBackground() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 3, 10]} fov={50} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={0.8} />
      <directionalLight position={[0, 5, 5]} intensity={0.6} />

      {/* Simplified courtroom background */}
      <mesh position={[0, 3, -8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#8b7355" />
      </mesh>
      <mesh position={[0, 3, -10]}>
        <boxGeometry args={[20, 6, 0.2]} />
        <meshStandardMaterial color="#d4a574" />
      </mesh>

      {/* Judge's bench */}
      <group position={[0, 1, -6]}>
        <mesh>
          <boxGeometry args={[6, 0.2, 2]} />
          <meshStandardMaterial color="#654321" opacity={0.4} transparent />
        </mesh>
      </group>

      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        autoRotate={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.5}
      />
    </>
  );
}

export default function JudgmentInterface3D({ 
  legalCase, 
  onJudgment,
  onBack 
}: JudgmentInterface3DProps) {
  const [selectedVerdict, setSelectedVerdict] = useState<"guilty" | "not-guilty" | null>(null);

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-900 via-amber-900/20 to-slate-900">
      {/* 3D Background */}
      <div className="absolute inset-0 opacity-20">
        <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <CourtroomBackground />
          </Suspense>
        </Canvas>
      </div>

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
                <h1 className="text-xl font-bold text-white">Your Judgment</h1>
                <p className="text-xs text-slate-400">Deliver your verdict</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 container mx-auto px-4 py-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Case Title */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-xl">{legalCase.title}</CardTitle>
              </CardHeader>
            </Card>

            {/* Judgment Options */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">What is your verdict?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant={selectedVerdict === "guilty" ? "default" : "outline"}
                  size="lg"
                  className={`w-full h-auto py-6 transition-all ${
                    selectedVerdict === "guilty"
                      ? "bg-red-600 hover:bg-red-700 text-white border-red-600"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-red-500"
                  }`}
                  onClick={() => setSelectedVerdict("guilty")}
                >
                  <div className="flex items-center gap-3 w-full">
                    <XCircle className="h-6 w-6" />
                    <div className="text-left flex-1">
                      <div className="font-semibold text-lg">Find Guilty</div>
                      <div className="text-sm opacity-90 font-normal">
                        The defendant violated cyber law and should be held accountable
                      </div>
                    </div>
                  </div>
                </Button>

                <Button
                  variant={selectedVerdict === "not-guilty" ? "default" : "outline"}
                  size="lg"
                  className={`w-full h-auto py-6 transition-all ${
                    selectedVerdict === "not-guilty"
                      ? "bg-green-600 hover:bg-green-700 text-white border-green-600"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-green-500"
                  }`}
                  onClick={() => setSelectedVerdict("not-guilty")}
                >
                  <div className="flex items-center gap-3 w-full">
                    <CheckCircle2 className="h-6 w-6" />
                    <div className="text-left flex-1">
                      <div className="font-semibold text-lg">Find Not Guilty</div>
                      <div className="text-sm opacity-90 font-normal">
                        The defendant's actions were legal or justified under the circumstances
                      </div>
                    </div>
                  </div>
                </Button>
              </CardContent>
            </Card>

            {/* Submit Button */}
            {selectedVerdict && (
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                <CardContent className="pt-6">
                  <Button
                    size="lg"
                    className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white py-6"
                    onClick={() => onJudgment(selectedVerdict)}
                  >
                    <Gavel className="h-5 w-5 mr-2" />
                    Deliver Final Judgment
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

