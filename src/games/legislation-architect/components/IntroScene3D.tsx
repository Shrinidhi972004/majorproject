import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Text3D, Center } from "@react-three/drei";
import { Suspense } from "react";
import * as THREE from "three";
import { Button } from "@/components/ui/button";
import { Scale, ArrowLeft } from "lucide-react";

interface IntroScene3DProps {
  onStart: () => void;
  onBack?: () => void;
}

function Scene3D() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, -10]} angle={0.3} penumbra={1} intensity={0.5} />

      {/* Floating legal documents */}
      <group>
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          const radius = 3;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const y = Math.sin(i * 0.5) * 1.5;
          
          return (
            <mesh key={i} position={[x, y, z]} rotation={[0, angle, 0]}>
              <boxGeometry args={[0.8, 1.2, 0.1]} />
              <meshStandardMaterial 
                color={i % 2 === 0 ? "#10b981" : "#059669"}
                emissive={i % 2 === 0 ? "#10b981" : "#059669"}
                emissiveIntensity={0.3}
              />
            </mesh>
          );
        })}
      </group>

      {/* Central scale of justice */}
      <group position={[0, -1, 0]}>
        <mesh>
          <cylinderGeometry args={[0.1, 0.1, 2, 32]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 1, 0]}>
          <boxGeometry args={[2, 0.1, 0.1]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[-0.8, 1.2, 0]}>
          <coneGeometry args={[0.3, 0.6, 8]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
        <mesh position={[0.8, 1.2, 0]}>
          <coneGeometry args={[0.3, 0.6, 8]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      </group>

      <OrbitControls 
        enableZoom={false} 
        enablePan={false} 
        autoRotate 
        autoRotateSpeed={0.5}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
}

export default function IntroScene3D({ onStart, onBack }: IntroScene3DProps) {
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

      {/* Overlay Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
        {/* Back Button */}
        {onBack && (
          <div className="absolute top-4 left-4 z-20">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-slate-300 hover:text-white hover:bg-slate-800/50 backdrop-blur-sm"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        )}

        <div className="text-center space-y-6 max-w-3xl">
          <div className="flex justify-center mb-4">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-2xl">
              <Scale className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Legislation Architect
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-300 mb-8">
            Explore the impact of laws and regulations on society, ethics, and digital rights
          </p>

          <div className="space-y-4 text-left max-w-2xl mx-auto">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-green-400">1</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Input Any Law</h3>
                <p className="text-sm text-slate-300">
                  Enter any law or regulation you want to explore - from data privacy to free speech
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-green-400">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">AI Analysis</h3>
                <p className="text-sm text-slate-300">
                  Our expert character explains real-life impacts, ethical considerations, and digital rights effects
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-green-400">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Learn & Understand</h3>
                <p className="text-sm text-slate-300">
                  Gain deep insights into how legislation shapes our digital world and society
                </p>
              </div>
            </div>
          </div>

          <Button 
            size="lg" 
            className="mt-8 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-6 text-lg"
            onClick={onStart}
          >
            Start Exploring Laws
          </Button>
        </div>
      </div>
    </div>
  );
}

