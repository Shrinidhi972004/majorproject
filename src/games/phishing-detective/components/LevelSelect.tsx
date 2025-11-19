import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Star, Trophy, Zap } from "lucide-react";
import { GameLevel } from "../types";

interface LevelSelectProps {
  levels: GameLevel[];
  completedLevels: number[];
  currentXP: number;
  onSelectLevel: (level: GameLevel) => void;
  mlRecommendation?: {
    recommendedLevel: number;
    difficulty: string;
    confidence: number;
    reason: string;
    predictedScore: number;
    successProbability: number;
  } | null;
  preAssessmentScore?: number | null;
}

export default function LevelSelect({ 
  levels, 
  completedLevels, 
  currentXP, 
  onSelectLevel,
  mlRecommendation,
  preAssessmentScore
}: LevelSelectProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "hard":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      case "expert":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "⭐";
      case "medium":
        return "⭐⭐";
      case "hard":
        return "⭐⭐⭐";
      case "expert":
        return "⭐⭐⭐⭐";
      default:
        return "⭐";
    }
  };

  return (
    <div className="space-y-6">
      {/* ML Recommendation Banner */}
      {mlRecommendation && (
        <Card className="bg-gradient-to-r from-purple-600/90 to-indigo-600/90 border-purple-400/50 backdrop-blur-sm shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <span className="text-2xl">🤖</span>
              AI-Powered Recommendation
            </CardTitle>
            <CardDescription className="text-slate-200">
              Based on your pre-assessment and performance history
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-200">Recommended Level:</span>
                <Badge className="bg-purple-600 text-white text-lg px-3 py-1">
                  Level {mlRecommendation.recommendedLevel}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-200">Difficulty:</span>
                <Badge className={getDifficultyColor(mlRecommendation.difficulty)}>
                  {mlRecommendation.difficulty}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-200">Predicted Score:</span>
                <span className="font-semibold text-white">{mlRecommendation.predictedScore}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-200">Success Probability:</span>
                <span className="font-semibold text-green-300">
                  {Math.round(mlRecommendation.successProbability * 100)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-200">Confidence:</span>
                <span className="font-semibold text-orange-300">
                  {Math.round(mlRecommendation.confidence * 100)}%
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-2 italic">
                "{mlRecommendation.reason}"
              </p>
              {preAssessmentScore !== null && (
                <div className="mt-3 pt-3 border-t border-purple-400/30">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Pre-Assessment Score:</span>
                    <span className="font-semibold text-slate-200">{preAssessmentScore}%</span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {levels.map((level) => {
          const isCompleted = completedLevels.includes(level.levelNumber);
          const isLocked = !level.unlocked;
          const isMLRecommended = mlRecommendation && level.levelNumber === mlRecommendation.recommendedLevel;

          return (
            <Card
              key={level.id}
              className={`relative transition-all hover:shadow-lg bg-slate-800/50 backdrop-blur-sm border-slate-700 ${
                isLocked
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer hover:scale-105 border-2 hover:border-purple-500/50"
              } ${isCompleted ? "border-yellow-500/50 bg-yellow-900/10" : ""} ${
                isMLRecommended ? "border-purple-500 bg-purple-900/20 ring-2 ring-purple-500/50" : ""
              }`}
              onClick={() => !isLocked && onSelectLevel(level)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {isCompleted ? (
                      <Trophy className="h-5 w-5 text-yellow-500" />
                    ) : isLocked ? (
                      <Lock className="h-5 w-5 text-slate-500" />
                    ) : isMLRecommended ? (
                      <Zap className="h-5 w-5 text-purple-400" />
                    ) : (
                      <Star className="h-5 w-5 text-purple-400" />
                    )}
                    <CardTitle className="text-lg text-white">Level {level.levelNumber}</CardTitle>
                    {isMLRecommended && (
                      <Badge className="bg-purple-600 text-white text-xs ml-2">
                        🤖 AI Recommended
                      </Badge>
                    )}
                  </div>
                </div>
                <Badge className={getDifficultyColor(level.difficulty)} variant="outline">
                  {getDifficultyIcon(level.difficulty)} {level.difficulty}
                </Badge>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-3 text-slate-300">{level.description}</CardDescription>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Emails:</span>
                    <span className="font-semibold text-white">{level.emails.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">XP Reward:</span>
                    <span className="font-semibold text-yellow-400">{level.xpReward}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Required Score:</span>
                    <span className="font-semibold text-white">{level.requiredScore}%</span>
                  </div>
                </div>
                {!isLocked && (
                  <Button 
                    className="w-full mt-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700" 
                    variant={isCompleted ? "outline" : "default"}
                  >
                    {isCompleted ? "Replay" : "Start Level"}
                  </Button>
                )}
                {isLocked && (
                  <div className="w-full mt-4 p-2 text-center text-xs text-slate-500">
                    Complete previous level to unlock
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

