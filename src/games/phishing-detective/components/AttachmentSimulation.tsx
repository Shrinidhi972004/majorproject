import { useState, useRef, useEffect } from "react";
import { PhishingEmail } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import VoiceControls from "./VoiceControls";
import { useVoice } from "../hooks/useVoice";
import { 
  FileText, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Download,
  FileWarning,
  ArrowRight
} from "lucide-react";

interface AttachmentSimulationProps {
  attachment: PhishingEmail;
  level: number;
  attachmentIndex: number;
  totalAttachments: number;
  score: number;
  onSelect: (isPhishing: boolean) => void;
  timeLimit?: number;
}

export default function AttachmentSimulation({
  attachment,
  level,
  attachmentIndex,
  totalAttachments,
  score,
  onSelect,
  timeLimit
}: AttachmentSimulationProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0);
  const [inspectedFile, setInspectedFile] = useState(false);
  const { speak, stopSpeaking } = useVoice({ enabled: true });
  const hasProceededRef = useRef(false);

  useEffect(() => {
    setSelectedAnswer(null);
    setShowFeedback(false);
    setInspectedFile(false);
    setTimeRemaining(timeLimit || 0);
    hasProceededRef.current = false;
  }, [attachment.id, attachmentIndex, timeLimit]);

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
    
    const isCorrect = isPhishing === attachment.isPhishing;
    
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

  const getFileIcon = (filename?: string) => {
    if (!filename) return <FileText className="h-8 w-8" />;
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FileText className="h-8 w-8 text-red-500" />;
    if (['doc', 'docx', 'docm'].includes(ext || '')) return <FileText className="h-8 w-8 text-blue-500" />;
    if (['zip', 'rar'].includes(ext || '')) return <FileText className="h-8 w-8 text-yellow-500" />;
    if (['exe', 'bat', 'scr'].includes(ext || '')) return <FileWarning className="h-8 w-8 text-red-600" />;
    return <FileText className="h-8 w-8" />;
  };

  const isCorrect = selectedAnswer === attachment.isPhishing;

  // Prepare text for voice reading
  const attachmentTextForVoice = `Email from ${attachment.from || 'Unknown'}. Subject: ${attachment.subject || 'No Subject'}. Attachment: ${attachment.filename || 'Unknown file'}. ${attachment.description || 'No description'}. ${attachment.body || ''}`;

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      <VoiceControls
        textToRead={attachmentTextForVoice}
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
                <p className="text-xs text-slate-400">Attachment Analysis</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-slate-800/50 border-slate-600 text-slate-300">
                Attachment {attachmentIndex + 1} / {totalAttachments}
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
                    <FileText className="h-5 w-5" />
                    Email with Attachment
                  </CardTitle>
                  <Badge variant="outline" className="bg-slate-700/50 border-slate-600">
                    {attachment.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Email Preview */}
                <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-700 space-y-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1">From:</div>
                    <div className="text-slate-200">{attachment.from || "Unknown Sender"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 mb-1">Subject:</div>
                    <div className="text-slate-200">{attachment.subject || "No Subject"}</div>
                  </div>
                  {attachment.body && (
                    <div>
                      <div className="text-xs text-slate-400 mb-1">Message:</div>
                      <div className="text-slate-300 whitespace-pre-wrap">{attachment.body}</div>
                    </div>
                  )}
                  
                  {/* Attachment */}
                  <div className="mt-4 pt-4 border-t border-slate-700">
                    <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      {getFileIcon(attachment.filename)}
                      <div className="flex-1">
                        <div className="text-slate-200 font-medium">{attachment.filename || "attachment.file"}</div>
                        <div className="text-xs text-slate-400 mt-1">
                          {attachment.description || "File attachment"}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setInspectedFile(true)}
                        className="border-slate-600"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Inspect
                      </Button>
                    </div>
                    
                    {inspectedFile && (
                      <div className="mt-3 p-3 bg-yellow-900/20 rounded border border-yellow-700/50">
                        <div className="text-xs text-yellow-300 space-y-1">
                          <div>• File Type: {attachment.filename?.split('.').pop()?.toUpperCase() || "UNKNOWN"}</div>
                          <div>• File Size: {attachment.isPhishing ? "Suspicious size detected" : "Normal size"}</div>
                          <div>• Sender: {attachment.from || "Unknown"}</div>
                          {attachment.filename?.includes('.exe') && (
                            <div className="text-red-400 font-semibold">⚠️ Executable file detected!</div>
                          )}
                          {attachment.filename?.includes('.docm') && (
                            <div className="text-yellow-400 font-semibold">⚠️ Macro-enabled document!</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {!showFeedback ? (
                  <div className="space-y-3">
                    <div className="text-sm text-slate-300 mb-4">
                      Analyze this attachment and make your decision:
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
                          <div className="font-semibold">Safe Attachment</div>
                          <div className="text-xs opacity-90">This file is safe to open</div>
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
                          <div className="font-semibold">Malicious Attachment</div>
                          <div className="text-xs opacity-90">This file is a security threat</div>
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
                          {attachment.isPhishing 
                            ? "This was indeed a malicious attachment. Good catch!"
                            : "This was a safe attachment. Be careful not to be too suspicious of legitimate files."}
                        </div>
                        {attachment.isPhishing && attachment.indicators.length > 0 && (
                          <div className="mt-3 text-sm">
                            <div className="font-semibold mb-1">Key indicators:</div>
                            <ul className="list-disc list-inside space-y-1">
                              {attachment.indicators.slice(0, 3).map((ind, idx) => (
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

