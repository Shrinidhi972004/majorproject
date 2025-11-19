import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, ArrowRight, CheckCircle2 } from "lucide-react";
import Completion3D from "./Completion3D";
import { useVoice } from "../hooks/useVoice";

interface LevelCompleteProps {
  levelNumber: number;
  score: number;
  requiredScore: number;
  xpEarned: number;
  correctAnswers: number;
  totalEmails: number;
  onNextLevel: () => void;
  onRetry: () => void;
  onLevelSelect: () => void;
  isLastLevel: boolean;
}

export default function LevelComplete({
  levelNumber,
  score,
  requiredScore,
  xpEarned,
  correctAnswers,
  totalEmails,
  onNextLevel,
  onRetry,
  onLevelSelect,
  isLastLevel,
}: LevelCompleteProps) {
  const passed = score >= requiredScore;
  const scorePercentage = (score / 100) * 100;
  const { speak } = useVoice({ enabled: true });

  // Voice announcement when level completion screen appears
  useEffect(() => {
    setTimeout(() => {
      if (passed) {
        const message = `Level ${levelNumber} complete! Congratulations! You scored ${score} percent. You got ${correctAnswers} out of ${totalEmails} correct. You earned ${xpEarned} experience points. ${isLastLevel ? "Amazing! You've completed all levels!" : "Great job!"}`;
        speak(message, {
          useFemaleVoice: true,
          rate: 0.95,
          pitch: 1.1
        });
      } else {
        const message = `Level ${levelNumber} failed. You scored ${score} percent, but you need ${requiredScore} percent to pass. You got ${correctAnswers} out of ${totalEmails} correct. Don't give up! Review the phishing indicators and try again.`;
        speak(message, {
          useFemaleVoice: true,
          rate: 0.95,
          pitch: 1.1
        });
      }
    }, 500);
  }, [levelNumber, score, requiredScore, passed, correctAnswers, totalEmails, xpEarned, isLastLevel, speak]);

  return (
    <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
          <div className={`h-12 w-12 rounded-full flex items-center justify-center ${
            passed ? "bg-green-900/30 border border-green-500/50" : "bg-red-900/30 border border-red-500/50"
          }`}>
            {passed ? (
              <CheckCircle2 className="h-7 w-7 text-green-400" />
            ) : (
              <Trophy className="h-7 w-7 text-red-400" />
            )}
          </div>
          <div>
            <CardTitle className="text-white">Level {levelNumber} {passed ? "Complete!" : "Failed"}</CardTitle>
            <CardDescription className="text-slate-300">
              {passed 
                ? `Congratulations! You've completed Level ${levelNumber}` 
                : `You need ${requiredScore}% to pass. Try again!`}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 3D Completion Scene */}
        {passed && (
          <div className="mb-6">
            <Completion3D preScore={requiredScore} postScore={score} />
          </div>
        )}

        {/* Score Display */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-white">Your Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${passed ? "text-green-400" : "text-red-400"}`}>
                {score}%
              </div>
              <Progress value={scorePercentage} className="mt-2 h-2" />
              <p className="text-xs text-slate-400 mt-2">
                Required: {requiredScore}% {passed ? "✓" : "✗"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-white">Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">Correct Answers:</span>
                  <span className="font-semibold text-white">{correctAnswers} / {totalEmails}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">XP Earned:</span>
                  <span className="font-semibold text-yellow-400">{xpEarned}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Result Message */}
        {passed ? (
          <div className="p-4 rounded-lg bg-green-900/30 border border-green-500/50">
            <p className="text-sm font-semibold text-green-400 mb-1">
              🎉 Excellent Work!
            </p>
            <p className="text-sm text-slate-300">
              You've successfully identified the phishing attempts. Keep up the great work!
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-red-900/30 border border-red-500/50">
            <p className="text-sm font-semibold text-red-400 mb-1">
              Keep Practicing!
            </p>
            <p className="text-sm text-slate-300">
              Review the phishing indicators and try again. You'll get better with practice!
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            onClick={onRetry}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            Retry Level
          </Button>
          {passed && !isLastLevel && (
            <Button 
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700" 
              onClick={onNextLevel}
            >
              Next Level
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
          {passed && isLastLevel && (
            <div className="p-4 rounded-lg bg-yellow-900/30 border border-yellow-500/50 flex-1 text-center">
              <p className="text-sm font-semibold text-yellow-400 mb-1">
                🏆 All Levels Complete!
              </p>
              <p className="text-xs text-slate-300">
                You've mastered all 50 levels!
              </p>
            </div>
          )}
          <Button 
            variant="outline" 
            onClick={onLevelSelect}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            Level Select
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

