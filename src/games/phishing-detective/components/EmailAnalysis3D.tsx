import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Html } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { PhishingEmail } from "../types";
import { Button } from "@/components/ui/button";

// 3D Email Object
function Email3D({ email, onSelect }: { email: PhishingEmail; onSelect: (isPhishing: boolean) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  const color = email.isPhishing ? "#ef4444" : "#22c55e";

  return (
    <group>
      {/* Email Envelope */}
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.1 : 1}
      >
        <boxGeometry args={[3, 2, 0.2]} />
        <meshStandardMaterial 
          color={color} 
          metalness={0.7} 
          roughness={0.3}
          emissive={color}
          emissiveIntensity={hovered ? 0.3 : 0.1}
        />
      </mesh>

      {/* Email Flap */}
      <mesh position={[0, 1, 0.1]} rotation={[Math.PI / 6, 0, 0]}>
        <boxGeometry args={[3, 0.5, 0.05]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Email Content Display */}
      <Html
        position={[0, -0.5, 0.2]}
        center
        transform
        occlude
        style={{
          pointerEvents: "none",
          width: "300px",
        }}
      >
        <div className="bg-card/90 backdrop-blur-sm p-4 rounded-lg border border-border shadow-lg">
          <p className="text-xs font-semibold mb-1">{email.subject}</p>
          <p className="text-xs text-muted-foreground">{email.from}</p>
        </div>
      </Html>

      {/* Interaction Buttons */}
      <Html position={[0, -2.5, 0]} center transform>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onSelect(false)}
            className="bg-green-500/10 hover:bg-green-500/20"
          >
            Legitimate
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onSelect(true)}
            className="bg-red-500/10 hover:bg-red-500/20"
          >
            Phishing
          </Button>
        </div>
      </Html>
    </group>
  );
}

// Warning Indicators
function WarningIndicator({ position, visible }: { position: [number, number, number]; visible: boolean }) {
  return (
    <mesh position={position} visible={visible}>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial 
        color="#ef4444" 
        emissive="#ef4444"
        emissiveIntensity={0.8}
        transparent
        opacity={visible ? 1 : 0}
      />
    </mesh>
  );
}

// Main Scene
function Scene({ email, onSelect }: { email: PhishingEmail; onSelect: (isPhishing: boolean) => void }) {
  const showIndicators = email.isPhishing;

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, -5, -5]} intensity={0.5} />
      <directionalLight position={[0, 5, 0]} intensity={0.5} />

      <Email3D email={email} onSelect={onSelect} />

      {/* Warning indicators around phishing emails */}
      {showIndicators && (
        <>
          <WarningIndicator position={[-2, 1, 0]} visible={showIndicators} />
          <WarningIndicator position={[2, 1, 0]} visible={showIndicators} />
          <WarningIndicator position={[0, 2, 0]} visible={showIndicators} />
        </>
      )}

      <OrbitControls enableZoom={true} enablePan={false} />
    </>
  );
}

interface EmailAnalysis3DProps {
  email: PhishingEmail;
  onSelect: (isPhishing: boolean) => void;
}

export default function EmailAnalysis3D({ email, onSelect }: EmailAnalysis3DProps) {
  return (
    <div className="w-full h-[500px] rounded-lg overflow-hidden bg-gradient-to-br from-purple-900/20 to-purple-600/10 border border-border">
      <Canvas 
        camera={{ position: [0, 0, 8], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <Scene email={email} onSelect={onSelect} />
        </Suspense>
      </Canvas>
    </div>
  );
}

