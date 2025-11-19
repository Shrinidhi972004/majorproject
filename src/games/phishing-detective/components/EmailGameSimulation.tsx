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
  Mail, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Clock,
  Eye,
  Link as LinkIcon,
  FileText,
  User,
  ArrowRight
} from "lucide-react";

interface EmailGameSimulationProps {
  email: PhishingEmail;
  level: number;
  emailIndex: number;
  totalEmails: number;
  score: number;
  onSelect: (isPhishing: boolean) => void;
  timeLimit?: number; // Optional time limit in seconds
}

export default function EmailGameSimulation({
  email,
  level,
  emailIndex,
  totalEmails,
  score,
  onSelect,
  timeLimit
}: EmailGameSimulationProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0);
  const [inspectedElements, setInspectedElements] = useState<Set<string>>(new Set());
  const [analysisMode, setAnalysisMode] = useState<"overview" | "headers" | "links" | "content">("overview");
  const { speak, stopSpeaking } = useVoice({ enabled: true });
  const hasProceededRef = useRef(false);

  // Reset all state when email changes
  useEffect(() => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setInspectedElements(new Set());
    setAnalysisMode("overview");
    setTimeRemaining(timeLimit || 0);
    hasProceededRef.current = false;
  }, [email.id, emailIndex, timeLimit]);

  // Timer countdown
  useEffect(() => {
    if (timeLimit && timeRemaining > 0 && !showFeedback) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            // Auto-submit if time runs out
            if (selectedAnswer === null) {
              handleAnswer(false); // Default to legitimate if no answer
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
    if (selectedAnswer !== null || showFeedback || hasProceededRef.current) return; // Prevent double submission
    setSelectedAnswer(isPhishing);
    setShowFeedback(true);
    hasProceededRef.current = false;
    
    const isCorrect = isPhishing === email.isPhishing;
    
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

  const extractLinks = (text: string): string[] => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.match(urlRegex) || [];
  };

  const links = extractLinks(email.body || '');
  const isCorrect = selectedAnswer === email.isPhishing;

  // Prepare text for voice reading
  const emailTextForVoice = `Email from ${email.from || 'Unknown'}. Subject: ${email.subject || 'No Subject'}. ${email.body || 'No content'}`;

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <VoiceControls
        textToRead={emailTextForVoice}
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
        {/* Header Bar - Consistent with GameLayout */}
        <div className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 p-4">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Level {level}</h1>
                <p className="text-xs text-slate-400">Email Analysis</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-slate-800/50 border-slate-600 text-slate-300">
                Email {emailIndex + 1} / {totalEmails}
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

        {/* Main Content Area */}
        <div className="flex-1 overflow-auto p-6">
          <div className="container mx-auto max-w-6xl">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Email Client Panel */}
              <div className="lg:col-span-2 space-y-4">
                {/* Email Client Header */}
                <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Mail className="h-5 w-5 text-blue-400" />
                        <CardTitle className="text-white">Email Client</CardTitle>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant={analysisMode === "overview" ? "default" : "ghost"}
                          size="sm"
                          onClick={() => setAnalysisMode("overview")}
                          className="text-xs"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          Overview
                        </Button>
                        <Button
                          variant={analysisMode === "headers" ? "default" : "ghost"}
                          size="sm"
                          onClick={() => setAnalysisMode("headers")}
                          className="text-xs"
                        >
                          <FileText className="h-3 w-3 mr-1" />
                          Headers
                        </Button>
                        <Button
                          variant={analysisMode === "links" ? "default" : "ghost"}
                          size="sm"
                          onClick={() => setAnalysisMode("links")}
                          className="text-xs"
                        >
                          <LinkIcon className="h-3 w-3 mr-1" />
                          Links
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Email Content */}
                    <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-700">
                      {/* Email Headers */}
                      <div className="space-y-3 mb-6 pb-6 border-b border-slate-700">
                        <div className="flex items-start gap-3">
                          <User className="h-4 w-4 text-slate-400 mt-1" />
                          <div className="flex-1">
                            <div className="text-xs text-slate-400 mb-1">From</div>
                            <div 
                              className="text-white font-medium cursor-pointer hover:text-blue-400 transition-colors"
                              onClick={() => inspectElement("sender")}
                            >
                              {email.from}
                              {!inspectedElements.has("sender") && (
                                <Badge variant="outline" className="ml-2 text-xs">Click to inspect</Badge>
                              )}
                            </div>
                            {inspectedElements.has("sender") && (
                              <div className="mt-2 p-2 bg-slate-800 rounded text-xs text-slate-300">
                                {email.isPhishing ? (
                                  <div className="space-y-1">
                                    <div className="text-red-400">⚠️ Suspicious sender detected</div>
                                    <div>Domain doesn't match legitimate company</div>
                                    <div>Check for typos: {email.from.includes('paypa1') || email.from.includes('arnazon') ? 'Yes' : 'No'}</div>
                                  </div>
                                ) : (
                                  <div className="text-green-400">✓ Verified sender from legitimate domain</div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs text-slate-400 mb-1">Subject</div>
                          <div className="text-white font-semibold">{email.subject}</div>
                        </div>

                        {analysisMode === "headers" && (
                          <div className="mt-4 p-3 bg-slate-800 rounded text-xs font-mono text-slate-300 space-y-1">
                            <div>Return-Path: {email.from}</div>
                            <div>Received: from mail.{email.from.split('@')[1]} (192.168.1.1)</div>
                            <div>Message-ID: &lt;{Date.now()}@mail.{email.from.split('@')[1]}&gt;</div>
                            <div>Date: {new Date().toLocaleString()}</div>
                            {email.isPhishing && (
                              <div className="text-red-400 mt-2">
                                ⚠️ SPF check failed | DKIM signature missing
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Email Body */}
                      <div className="prose prose-invert max-w-none">
                        <div className="text-slate-200 whitespace-pre-wrap leading-relaxed">
                          {email.body}
                        </div>
                      </div>

                      {/* Links Section */}
                      {analysisMode === "links" && links.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-slate-700">
                          <div className="text-sm font-semibold text-white mb-3">Links in Email:</div>
                          <div className="space-y-2">
                            {links.map((link, index) => (
                              <div
                                key={index}
                                className="p-3 bg-slate-800 rounded border border-slate-700 cursor-pointer hover:border-blue-400 transition-colors"
                                onClick={() => inspectElement(`link-${index}`)}
                              >
                                <div className="flex items-center gap-2">
                                  <ExternalLink className="h-4 w-4 text-blue-400" />
                                  <span className="text-sm text-blue-400 break-all">{link}</span>
                                </div>
                                {inspectedElements.has(`link-${index}`) && (
                                  <div className="mt-2 p-2 bg-slate-900 rounded text-xs">
                                    {email.isPhishing ? (
                                      <div className="text-red-400">
                                        ⚠️ Link points to: {link.replace('https://', '').split('/')[0]}<br/>
                                        This domain is not associated with the claimed sender
                                      </div>
                                    ) : (
                                      <div className="text-green-400">
                                        ✓ Link verified to legitimate domain
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Phishing Indicators (shown after inspection) */}
                      {email.isPhishing && inspectedElements.size > 0 && (
                        <Alert className="mt-6 bg-red-950/50 border-red-500/50">
                          <AlertTriangle className="h-4 w-4 text-red-400" />
                          <AlertDescription className="text-red-200">
                            <div className="font-semibold mb-2">Phishing Indicators Detected:</div>
                            <ul className="list-disc list-inside space-y-1 text-sm">
                              {email.indicators.map((indicator, idx) => (
                                <li key={idx}>{indicator}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Analysis Tools */}
                <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">Analysis Tools</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant={inspectedElements.has("sender") ? "default" : "outline"}
                        size="sm"
                        onClick={() => inspectElement("sender")}
                        className="justify-start"
                      >
                        <User className="h-4 w-4 mr-2" />
                        Verify Sender
                      </Button>
                      <Button
                        variant={inspectedElements.has("links") ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          inspectElement("links");
                          setAnalysisMode("links");
                        }}
                        className="justify-start"
                      >
                        <LinkIcon className="h-4 w-4 mr-2" />
                        Check Links
                      </Button>
                      <Button
                        variant={inspectedElements.has("headers") ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          inspectElement("headers");
                          setAnalysisMode("headers");
                        }}
                        className="justify-start"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        View Headers
                      </Button>
                      <Button
                        variant={inspectedElements.has("content") ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          inspectElement("content");
                          setAnalysisMode("overview");
                        }}
                        className="justify-start"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Analyze Content
                      </Button>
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
                          Analyze the email above and make your decision:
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
                              <div className="font-semibold">Legitimate Email</div>
                              <div className="text-xs opacity-90">This email is safe</div>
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
                              <div className="font-semibold">Phishing Email</div>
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
                              {email.isPhishing 
                                ? "This was indeed a phishing email. Good catch!"
                                : "This was a legitimate email. Be careful not to be too suspicious of legitimate communications."}
                            </div>
                            {email.isPhishing && email.indicators.length > 0 && (
                              <div className="mt-3 text-sm">
                                <div className="font-semibold mb-1">Key indicators:</div>
                                <ul className="list-disc list-inside space-y-1">
                                  {email.indicators.slice(0, 3).map((ind, idx) => (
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
      {/* Floating email icons */}
      {Array.from({ length: 10 }).map((_, i) => {
        const angle = (i / 10) * Math.PI * 2;
        const radius = 3;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(i) * 2;
        
        return (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[0.3, 0.2, 0.05]} />
            <meshStandardMaterial 
              color={i % 2 === 0 ? "#ef4444" : "#22c55e"}
              emissive={i % 2 === 0 ? "#ef4444" : "#22c55e"}
              emissiveIntensity={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
}

