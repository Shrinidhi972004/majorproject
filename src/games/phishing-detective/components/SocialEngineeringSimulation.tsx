import { useState, useRef, useEffect } from "react";
import { PhishingEmail } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import VoiceControls from "./VoiceControls";
import { useVoice } from "../hooks/useVoice";
import { 
  Phone, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock,
  MessageSquare,
  ArrowRight
} from "lucide-react";

interface SocialEngineeringSimulationProps {
  scenario: PhishingEmail;
  level: number;
  scenarioIndex: number;
  totalScenarios: number;
  score: number;
  onSelect: (isPhishing: boolean) => void;
  timeLimit?: number;
}

export default function SocialEngineeringSimulation({
  scenario,
  level,
  scenarioIndex,
  totalScenarios,
  score,
  onSelect,
  timeLimit
}: SocialEngineeringSimulationProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0);
  const { speak, stopSpeaking } = useVoice({ enabled: true });
  const hasProceededRef = useRef(false);

  useEffect(() => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setTimeRemaining(timeLimit || 0);
    hasProceededRef.current = false;
  }, [scenario.id, scenarioIndex, timeLimit]);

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
    
    const isCorrect = isPhishing === scenario.isPhishing;
    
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

  const isCorrect = selectedAnswer === scenario.isPhishing;

  // Prepare text for voice reading
  const scenarioTextForVoice = `Scenario: ${scenario.scenario || 'Social Engineering Scenario'}. ${scenario.description || 'No description'}. ${scenario.script ? `Script: ${scenario.script}` : ''}`;

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <VoiceControls
        textToRead={scenarioTextForVoice}
        enabled={!showFeedback}
      />
      <div className="relative z-10 w-full h-full flex flex-col">
        <div className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 p-4">
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Level {level}</h1>
                <p className="text-xs text-slate-400">Social Engineering Scenario</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-slate-800/50 border-slate-600 text-slate-300">
                Scenario {scenarioIndex + 1} / {totalScenarios}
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

        <div className="flex-1 overflow-y-auto p-6">
          <div className="container mx-auto max-w-4xl">
            <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Phone className="h-5 w-5" />
                    {scenario.scenario || "Social Engineering Scenario"}
                  </CardTitle>
                  <Badge variant="outline" className="bg-slate-700/50 border-slate-600">
                    {scenario.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-700">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <p className="text-slate-300 leading-relaxed">
                        {scenario.description || "A social engineering scenario is being presented to you."}
                      </p>
                      {scenario.script && (
                        <div className="bg-slate-800/50 rounded p-4 border-l-4 border-blue-500">
                          <p className="text-sm text-slate-200 italic">
                            "{scenario.script}"
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {!showFeedback ? (
                  <div className="space-y-3">
                    <div className="text-sm text-slate-300 mb-4">
                      Analyze this scenario and make your decision:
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
                          <div className="font-semibold">Legitimate Interaction</div>
                          <div className="text-xs opacity-90">This scenario is safe</div>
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
                          <div className="font-semibold">Social Engineering Attack</div>
                          <div className="text-xs opacity-90">This is a security threat</div>
                        </div>
                      </Button>
                    </div>
                  </div>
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
                          {scenario.isPhishing 
                            ? "This was indeed a social engineering attack. Good catch!"
                            : "This was a legitimate interaction. Be careful not to be too suspicious of legitimate communications."}
                        </div>
                        {scenario.isPhishing && scenario.indicators.length > 0 && (
                          <div className="mt-3 text-sm">
                            <div className="font-semibold mb-1">Key indicators:</div>
                            <ul className="list-disc list-inside space-y-1">
                              {scenario.indicators.slice(0, 3).map((ind, idx) => (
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
  );
}

