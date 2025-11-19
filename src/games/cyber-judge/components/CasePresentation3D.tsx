import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { LegalCase } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Scale, Users, FileText, Gavel } from "lucide-react";

interface CasePresentation3DProps {
  legalCase: LegalCase;
  onMakeJudgment: () => void;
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

      {/* Judge's bench silhouette */}
      <group position={[0, 1, -6]}>
        <mesh>
          <boxGeometry args={[6, 0.2, 2]} />
          <meshStandardMaterial color="#654321" opacity={0.3} transparent />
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

export default function CasePresentation3D({ 
  legalCase, 
  onMakeJudgment,
  onBack 
}: CasePresentation3DProps) {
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
                <h1 className="text-xl font-bold text-white">Virtual Courtroom</h1>
                <p className="text-xs text-slate-400">Case Presentation</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-amber-900/30 border-amber-600/50 text-amber-400">
              Case #{legalCase.id}
            </Badge>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 container mx-auto px-4 py-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Case Title */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-amber-600/20 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-amber-400" />
                  </div>
                  <div>
                    <CardTitle className="text-white text-2xl">{legalCase.title}</CardTitle>
                    <CardDescription className="text-slate-300 mt-1">
                      Review the case details and arguments from both sides
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Case Description */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="h-5 w-5 text-amber-400" />
                  Case Background
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                  {legalCase.description}
                </p>
              </CardContent>
            </Card>

            {/* Prosecution and Defence */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Prosecution */}
              <Card className="bg-red-950/30 backdrop-blur-sm border-red-700/50">
                <CardHeader>
                  <CardTitle className="text-red-300 flex items-center gap-2">
                    <Scale className="h-5 w-5" />
                    Prosecution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                    {legalCase.prosecution}
                  </p>
                </CardContent>
              </Card>

              {/* Defence */}
              <Card className="bg-blue-950/30 backdrop-blur-sm border-blue-700/50">
                <CardHeader>
                  <CardTitle className="text-blue-300 flex items-center gap-2">
                    <Scale className="h-5 w-5" />
                    Defence
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-200 leading-relaxed whitespace-pre-line">
                    {legalCase.defense}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Action Button */}
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <p className="text-slate-300">
                    You have reviewed the case and heard both sides. Now it's time to deliver your judgment.
                  </p>
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-8 py-6"
                    onClick={onMakeJudgment}
                  >
                    <Gavel className="h-5 w-5 mr-2" />
                    Deliver Judgment
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

