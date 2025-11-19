import { useState, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Suspense } from "react";
import * as THREE from "three";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Scale, ArrowRight, Sparkles } from "lucide-react";

interface LawInput3DProps {
  onAnalyze: (lawText: string) => void;
  onBack?: () => void;
}

function Scene3D() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, -10]} angle={0.3} penumbra={1} intensity={0.5} />

      {/* Floating legal documents */}
      <group ref={groupRef}>
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const radius = 3.5;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const y = Math.sin(i * 0.6) * 2;
          
          return (
            <mesh key={i} position={[x, y, z]} rotation={[0, angle, Math.PI / 4]}>
              <boxGeometry args={[0.7, 1, 0.1]} />
              <meshStandardMaterial 
                color={i % 3 === 0 ? "#10b981" : i % 3 === 1 ? "#059669" : "#047857"}
                emissive={i % 3 === 0 ? "#10b981" : i % 3 === 1 ? "#059669" : "#047857"}
                emissiveIntensity={0.3}
              />
            </mesh>
          );
        })}
      </group>

      {/* Central scale */}
      <group position={[0, -2, 0]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.1, 1.5, 32]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[1.5, 0.08, 0.08]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[-0.6, 1, 0]}>
          <coneGeometry args={[0.25, 0.5, 8]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        <mesh position={[0.6, 1, 0]}>
          <coneGeometry args={[0.25, 0.5, 8]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      </group>

      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        autoRotate 
        autoRotateSpeed={0.3}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
}

export default function LawInput3D({ onAnalyze, onBack }: LawInput3DProps) {
  const [lawText, setLawText] = useState("");

  const exampleLaws = [
    "Ban online anonymity",
    "Allow free data sharing between companies",
    "Mandatory data encryption for all services",
    "Require government surveillance of all communications",
    "Remove content moderation requirements",
  ];

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-900 via-green-900/20 to-slate-900">
      {/* 3D Scene */}
      <div className="absolute inset-0 opacity-30">
        <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Scene3D />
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
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center">
                <Scale className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Legislation Architect</h1>
                <p className="text-xs text-slate-400">Input any law to explore its impact</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 container mx-auto px-4 py-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center gap-2">
                  <Sparkles className="h-6 w-6 text-green-400" />
                  Enter a Law or Regulation
                </CardTitle>
                <CardDescription className="text-slate-300">
                  Type any law, regulation, or policy you want to explore. Our AI expert will analyze its real-life impact, ethical considerations, and digital rights effects.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="law-input" className="text-slate-200">Law or Regulation</Label>
                  <Textarea 
                    id="law-input"
                    placeholder="Example: Ban online anonymity, Allow free data sharing, Mandatory data encryption..."
                    value={lawText}
                    onChange={(e) => setLawText(e.target.value)}
                    rows={6}
                    className="bg-slate-900/50 border-slate-700 text-slate-200 placeholder:text-slate-500 focus:border-green-500"
                  />
                </div>

                {/* Example Laws */}
                <div className="space-y-3">
                  <Label className="text-slate-200">Quick Examples (Click to use)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {exampleLaws.map((example, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        className="justify-start text-left h-auto py-3 px-4 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white hover:border-green-500"
                        onClick={() => setLawText(example)}
                      >
                        <span className="text-sm">{example}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setLawText("")}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                    disabled={!lawText}
                  >
                    Clear
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                    onClick={() => onAnalyze(lawText)}
                    disabled={!lawText.trim()}
                  >
                    Analyze Law
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Info Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white text-base">Real-Life Impact</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-300">
                    Understand how the law affects individuals, businesses, and society in practical terms.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white text-base">Ethical Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-300">
                    Explore the ethical implications and moral considerations of the proposed legislation.
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                <CardHeader className="pb-3">
                  <CardTitle className="text-white text-base">Digital Rights</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-300">
                    Learn how the law impacts privacy, freedom of expression, and other digital rights.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

