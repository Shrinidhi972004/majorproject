import { useState, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, PerspectiveCamera } from "@react-three/drei";
import { Suspense } from "react";
import * as THREE from "three";
import { PhishingEmail } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import VoiceControls from "./VoiceControls";
import { useVoice } from "../hooks/useVoice";
import { 
  Globe, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Clock,
  Eye,
  Lock,
  Search,
  ArrowRight
} from "lucide-react";

interface WebsiteGameSimulationProps {
  website: PhishingEmail;
  level: number;
  websiteIndex: number;
  totalWebsites: number;
  score: number;
  onSelect: (isPhishing: boolean) => void;
  timeLimit?: number;
}

export default function WebsiteGameSimulation({
  website,
  level,
  websiteIndex,
  totalWebsites,
  score,
  onSelect,
  timeLimit
}: WebsiteGameSimulationProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0);
  const [inspectedElements, setInspectedElements] = useState<Set<string>>(new Set());
  const { speak, stopSpeaking } = useVoice({ enabled: true });
  const hasProceededRef = useRef(false);

  // Reset all state when website changes
  useEffect(() => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setInspectedElements(new Set());
    setTimeRemaining(timeLimit || 0);
    hasProceededRef.current = false;
  }, [website.id, websiteIndex, timeLimit]);

  // Timer countdown
  useEffect(() => {
    if (timeLimit && timeRemaining > 0 && !showFeedback) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            if (selectedAnswer === null) {
              handleAnswer(false);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRemaining, timeLimit, selectedAnswer, showFeedback]);

  const handleAnswer = (isPhishing: boolean) => {
    if (selectedAnswer !== null || showFeedback || hasProceededRef.current) return;
    setSelectedAnswer(isPhishing);
    setShowFeedback(true);
    hasProceededRef.current = false;
    
    const isCorrect = isPhishing === website.isPhishing;
    
    // Voice feedback for answer - wait for it to complete before proceeding
    const feedbackMessage = isCorrect 
      ? "Correct! Well done! You identified this correctly."
      : "Incorrect. This was not the right answer. Please review the indicators.";
    
    const proceedToNext = () => {
      if (!hasProceededRef.current) {
        hasProceededRef.current = true;
        stopSpeaking(); // Stop any ongoing voice
        onSelect(isPhishing);
      }
    };
    
    speak(feedbackMessage, {
      useFemaleVoice: true,
      rate: 0.95,
      pitch: 1.1,
      onEnd: () => {
        // Wait a bit more after voice finishes, then proceed
        setTimeout(() => {
          proceedToNext();
        }, 500);
      }
    });
    
    // Fallback timeout in case voice doesn't complete (safety measure - 6 seconds)
    setTimeout(() => {
      proceedToNext();
    }, 6000);
  };

  const inspectElement = (element: string) => {
    setInspectedElements(prev => new Set(prev).add(element));
  };

  const isCorrect = selectedAnswer === website.isPhishing;

  // Prepare text for voice reading
  const websiteTextForVoice = `Website: ${website.title || 'Untitled'}. URL: ${website.url || 'No URL'}. ${website.description || 'No description'}`;

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <VoiceControls
        textToRead={websiteTextForVoice}
        enabled={!showFeedback}
      />
      {/* 3D Background Scene */}
      <div className="absolute inset-0 opacity-20">
        <Canvas>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} />
          <Suspense fallback={null}>
            <BackgroundScene />
          </Suspense>
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>

      {/* Game UI Overlay */}
      <div className="relative z-10 w-full h-full flex flex-col">
        {/* Header Bar */}
        <div className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 p-4">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Level {level}</h1>
                <p className="text-xs text-slate-400">Website Analysis</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-slate-800/50 border-slate-600 text-slate-300">
                Website {websiteIndex + 1} / {totalWebsites}
              </Badge>
              <Badge variant="outline" className="bg-green-900/30 border-green-600/50 text-green-400">
                Score: {score}%
              </Badge>
              {timeLimit && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-800/50 border border-slate-700">
                  <Clock className={`h-4 w-4 ${timeRemaining < 10 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
                  <span className={`font-mono text-sm ${timeRemaining < 10 ? 'text-red-400' : 'text-slate-300'}`}>
                    {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="container mx-auto max-w-7xl">
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Website Preview */}
              <div className="lg:col-span-2 space-y-4">
                <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white flex items-center gap-2">
                        <Globe className="h-5 w-5" />
                        Website Preview
                      </CardTitle>
                      <Badge variant="outline" className="bg-slate-700/50 border-slate-600">
                        {website.difficulty}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Browser Window */}
                    <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                      {/* Browser Bar */}
                      <div className="bg-slate-800 px-4 py-2 flex items-center gap-2 border-b border-slate-700">
                        <div className="flex gap-2">
                          <div className="h-3 w-3 rounded-full bg-red-500"></div>
                          <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                          <div className="h-3 w-3 rounded-full bg-green-500"></div>
                        </div>
                        <div className="flex-1 mx-4 bg-slate-900 rounded px-4 py-1.5 flex items-center gap-2">
                          <Lock className="h-3 w-3 text-slate-500" />
                          <span className="text-xs text-slate-400 font-mono">{website.url || "https://example.com"}</span>
                        </div>
                      </div>
                      
                      {/* Website Content */}
                      <div className="p-6 bg-white min-h-[400px]">
                        <div className="space-y-4">
                          <h1 className="text-2xl font-bold text-gray-900">{website.title || "Website Title"}</h1>
                          <p className="text-gray-700">{website.description || "Website description goes here..."}</p>
                          
                          {website.screenshot && (
                            <div className="mt-4 p-4 bg-gray-100 rounded border-2 border-dashed border-gray-300">
                              <p className="text-sm text-gray-600 text-center">[Website Screenshot Preview]</p>
                            </div>
                          )}
                          
                          {/* Inspection Tools */}
                          <div className="mt-6 pt-4 border-t border-gray-200">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                variant={inspectedElements.has("url") ? "default" : "outline"}
                                size="sm"
                                onClick={() => inspectElement("url")}
                                className="text-xs"
                              >
                                <Search className="h-3 w-3 mr-1" />
                                Inspect URL
                              </Button>
                              <Button
                                variant={inspectedElements.has("ssl") ? "default" : "outline"}
                                size="sm"
                                onClick={() => inspectElement("ssl")}
                                className="text-xs"
                              >
                                <Lock className="h-3 w-3 mr-1" />
                                Check SSL
                              </Button>
                              <Button
                                variant={inspectedElements.has("design") ? "default" : "outline"}
                                size="sm"
                                onClick={() => inspectElement("design")}
                                className="text-xs"
                              >
                                <Eye className="h-3 w-3 mr-1" />
                                Analyze Design
                              </Button>
                            </div>
                            
                            {/* Inspection Results */}
                            {inspectedElements.size > 0 && (
                              <div className="mt-4 p-3 bg-yellow-50 rounded border border-yellow-200">
                                <p className="text-xs font-semibold text-yellow-900 mb-2">Inspection Results:</p>
                                <ul className="text-xs text-yellow-800 space-y-1">
                                  {inspectedElements.has("url") && (
                                    <li>• URL Analysis: {website.url?.includes("http://") ? "⚠️ HTTP (not secure)" : website.url ? "✓ HTTPS detected" : "No URL provided"}</li>
                                  )}
                                  {inspectedElements.has("ssl") && (
                                    <li>• SSL Certificate: {website.isPhishing ? "⚠️ Suspicious certificate" : "✓ Valid certificate"}</li>
                                  )}
                                  {inspectedElements.has("design") && (
                                    <li>• Design Quality: {website.isPhishing ? "⚠️ Inconsistencies detected" : "✓ Professional design"}</li>
                                  )}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Decision Panel */}
              <div className="space-y-4">
                <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700 sticky top-6">
                  <CardHeader>
                    <CardTitle className="text-white">Your Decision</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!showFeedback ? (
                      <>
                        <div className="text-sm text-slate-300 mb-4">
                          Analyze the website above and make your decision:
                        </div>
                        <div className="space-y-3">
                          <Button
                            variant="outline"
                            className={`w-full h-auto py-6 transition-all ${
                              selectedAnswer === false
                                ? "bg-green-600 hover:bg-green-700 text-white border-green-600"
                                : selectedAnswer === null
                                ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-green-500"
                                : "bg-slate-800/50 text-slate-400 border-slate-700 cursor-not-allowed"
                            }`}
                            onClick={() => handleAnswer(false)}
                            disabled={selectedAnswer !== null}
                          >
                            <CheckCircle2 className="h-5 w-5 mr-2" />
                            <div className="text-left">
                              <div className="font-semibold">Legitimate Website</div>
                              <div className="text-xs opacity-90">This website is safe</div>
                            </div>
                          </Button>
                          <Button
                            variant="outline"
                            className={`w-full h-auto py-6 transition-all ${
                              selectedAnswer === true
                                ? "bg-red-600 hover:bg-red-700 text-white border-red-600"
                                : selectedAnswer === null
                                ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 hover:border-red-500"
                                : "bg-slate-800/50 text-slate-400 border-slate-700 cursor-not-allowed"
                            }`}
                            onClick={() => handleAnswer(true)}
                            disabled={selectedAnswer !== null}
                          >
                            <AlertTriangle className="h-5 w-5 mr-2" />
                            <div className="text-left">
                              <div className="font-semibold">Phishing Website</div>
                              <div className="text-xs opacity-90">This is a security threat</div>
                            </div>
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-4">
                        <Alert className={isCorrect ? "bg-green-950/50 border-green-500/50" : "bg-red-950/50 border-red-500/50"}>
                          {isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 text-green-400" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-400" />
                          )}
                          <AlertDescription className={isCorrect ? "text-green-200" : "text-red-200"}>
                            <div className="font-semibold mb-2">
                              {isCorrect ? "✓ Correct!" : "✗ Incorrect"}
                            </div>
                            <div className="text-sm">
                              {website.isPhishing 
                                ? "This was indeed a phishing website. Good catch!"
                                : "This was a legitimate website. Be careful not to be too suspicious of legitimate sites."}
                            </div>
                            {website.isPhishing && website.indicators.length > 0 && (
                              <div className="mt-3 text-sm">
                                <div className="font-semibold mb-1">Key indicators:</div>
                                <ul className="list-disc list-inside space-y-1">
                                  {website.indicators.slice(0, 3).map((ind, idx) => (
                                    <li key={idx}>{ind}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </AlertDescription>
                        </Alert>
                        <Button
                          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
                          onClick={() => {
                            if (!hasProceededRef.current) {
                              hasProceededRef.current = true;
                              stopSpeaking();
                              onSelect(selectedAnswer === true);
                            }
                          }}
                        >
                          Next Question
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 3D Background Scene
function BackgroundScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 3;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(i) * 2;
        
        return (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.3, 0.2, 0.05]} />
            <meshStandardMaterial 
              color={i % 2 === 0 ? "#3b82f6" : "#8b5cf6"}
              emissive={i % 2 === 0 ? "#3b82f6" : "#8b5cf6"}
              emissiveIntensity={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
}

