import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { Button } from "@/components/ui/button";
import { Gavel, ArrowLeft } from "lucide-react";

interface Courtroom3DProps {
  onStart: () => void;
  onBack?: () => void;
}

function CourtroomScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 3, 12]} fov={50} />
      <ambientLight intensity={0.6} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 10, -10]} angle={0.3} penumbra={1} intensity={0.5} />
      <directionalLight position={[0, 5, 5]} intensity={0.8} />

      <group ref={groupRef}>
        {/* Courtroom floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#8b7355" />
        </mesh>

        {/* Judge's bench */}
        <group position={[0, 1, -6]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[6, 0.2, 2]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          <mesh position={[-2.5, 0.1, 0]}>
            <boxGeometry args={[0.3, 1.5, 0.3]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          <mesh position={[2.5, 0.1, 0]}>
            <boxGeometry args={[0.3, 1.5, 0.3]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          {/* Gavel on bench */}
          <group position={[0, 0.3, 0.5]}>
            <mesh>
              <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
              <meshStandardMaterial color="#8b7355" />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.15, 0.1, 0.15]} />
              <meshStandardMaterial color="#8b7355" />
            </mesh>
          </group>
        </group>

        {/* Prosecution table */}
        <group position={[-4, 0.5, -2]}>
          <mesh>
            <boxGeometry args={[3, 0.1, 1.5]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          <mesh position={[-1.2, -0.3, 0]}>
            <boxGeometry args={[0.2, 0.6, 0.2]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          <mesh position={[1.2, -0.3, 0]}>
            <boxGeometry args={[0.2, 0.6, 0.2]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
        </group>

        {/* Defence table */}
        <group position={[4, 0.5, -2]}>
          <mesh>
            <boxGeometry args={[3, 0.1, 1.5]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          <mesh position={[-1.2, -0.3, 0]}>
            <boxGeometry args={[0.2, 0.6, 0.2]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
          <mesh position={[1.2, -0.3, 0]}>
            <boxGeometry args={[0.2, 0.6, 0.2]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
        </group>

        {/* Jury box (simplified) */}
        <group position={[6, 1, 0]}>
          <mesh>
            <boxGeometry args={[0.2, 2, 4]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
        </group>

        {/* Witness stand */}
        <group position={[0, 0.3, -2]}>
          <mesh>
            <cylinderGeometry args={[0.5, 0.5, 0.6, 16]} />
            <meshStandardMaterial color="#8b7355" />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.6, 0.1, 0.6]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
        </group>

        {/* Courtroom walls */}
        <mesh position={[0, 3, -10]}>
          <boxGeometry args={[20, 6, 0.2]} />
          <meshStandardMaterial color="#d4a574" />
        </mesh>
        <mesh position={[-10, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[20, 6, 0.2]} />
          <meshStandardMaterial color="#d4a574" />
        </mesh>
        <mesh position={[10, 3, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <boxGeometry args={[20, 6, 0.2]} />
          <meshStandardMaterial color="#d4a574" />
        </mesh>

        {/* Ceiling */}
        <mesh position={[0, 6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#f5f5dc" />
        </mesh>

        {/* Scale of justice above judge */}
        <group position={[0, 4, -6]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 1, 8]} />
            <meshStandardMaterial color="#8b7355" />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[1.5, 0.05, 0.05]} />
            <meshStandardMaterial color="#8b7355" />
          </mesh>
          <mesh position={[-0.6, 0.7, 0]}>
            <coneGeometry args={[0.2, 0.4, 8]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[0.6, 0.7, 0]}>
            <coneGeometry args={[0.2, 0.4, 8]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
        </group>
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

export default function Courtroom3D({ onStart, onBack }: Courtroom3DProps) {
  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-900 via-amber-900/20 to-slate-900">
      {/* 3D Scene */}
      <div className="absolute inset-0">
        <Canvas gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <CourtroomScene />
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
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-2xl">
              <Gavel className="h-12 w-12 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Cyber Judge
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-300 mb-8">
            Step into the virtual courtroom and deliver justice in cyber law cases
          </p>

          <div className="space-y-4 text-left max-w-2xl mx-auto">
            <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-amber-400">1</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Review the Case</h3>
                <p className="text-sm text-slate-300">
                  Examine real-world inspired cyber law cases with detailed evidence and arguments
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-amber-400">2</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Hear Both Sides</h3>
                <p className="text-sm text-slate-300">
                  Listen to prosecution and defence arguments, then make your judgment
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-bold text-amber-400">3</span>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Learn from Expert</h3>
                <p className="text-sm text-slate-300">
                  Get detailed feedback on your judgment and learn the correct legal approach
                </p>
              </div>
            </div>
          </div>

          <Button 
            size="lg" 
            className="mt-8 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-8 py-6 text-lg"
            onClick={onStart}
          >
            Enter the Courtroom
          </Button>
        </div>
      </div>
    </div>
  );
}

