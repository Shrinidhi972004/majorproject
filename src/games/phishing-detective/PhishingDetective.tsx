import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { GameStage, GameLevel } from "./types";
import { PRE_ASSESSMENT_QUESTION_POOL, POST_ASSESSMENT_QUESTIONS } from "./constants";
import { generateLevels } from "./utils/levelGenerator";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useML } from "@/hooks/useML";
import { getGameDifficulty, adjustLevelDifficulty } from "@/lib/ml/gameIntegration";
import { analyzeAssessmentAndRecommendLevel } from "@/lib/ml/assessmentAnalyzer";
import { assessmentQuestionSelector } from "@/lib/ml/assessmentQuestionSelector";
import type { AssessmentQuestion } from "./types";
import FullGame3D from "./components/FullGame3D";
import PhishingGameSimulation from "./components/PhishingGameSimulation";
import LevelSelect from "./components/LevelSelect";
import LevelComplete from "./components/LevelComplete";
import Completion3DFull from "./components/Completion3DFull";
import GameLayout from "./components/GameLayout";

const GAME_ID = "phishing-detective";

const PhishingDetective = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<GameStage>("intro");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  
  // Level system state
  const [levels, setLevels] = useState<GameLevel[]>([]);
  const [currentLevel, setCurrentLevel] = useState<GameLevel | null>(null);
  const [currentEmailIndex, setCurrentEmailIndex] = useState(0);
  const [levelAnswers, setLevelAnswers] = useState<boolean[]>([]);
  const [levelScore, setLevelScore] = useState(0);
  
  // Assessment scores and answers
  const [preAssessmentAnswers, setPreAssessmentAnswers] = useState<string[]>([]);
  const [postAssessmentAnswers, setPostAssessmentAnswers] = useState<string[]>([]);
  const [preScore, setPreScore] = useState<number | null>(null);
  const [postScore, setPostScore] = useState<number | null>(null);
  const [selectedPreAssessmentQuestions, setSelectedPreAssessmentQuestions] = useState<AssessmentQuestion[]>([]);
  const [mlLevelRecommendation, setMlLevelRecommendation] = useState<{
    recommendedLevel: number;
    difficulty: string;
    confidence: number;
    reason: string;
    predictedScore: number;
    successProbability: number;
  } | null>(null);

  // ML hook
  const { isInitialized: mlInitialized, getDifficultyPrediction } = useML();

  // Load game progress from database
  const { data: gameProgressData, isLoading: progressLoading } = useQuery({
    queryKey: ['gameProgress', GAME_ID],
    queryFn: () => api.getGameProgress(GAME_ID),
  });

  const completedLevels = gameProgressData?.completedLevels || [];
  const totalXP = gameProgressData?.gameProgress?.xp || 0;
  
  // Track if current level was just completed (for post-assessment trigger)
  const [justCompletedLevel, setJustCompletedLevel] = useState<number | null>(null);

  // Complete level mutation
  const completeLevelMutation = useMutation({
    mutationFn: ({ levelNumber, score, xpEarned }: { levelNumber: number; score: number; xpEarned: number }) =>
      api.completeLevel(GAME_ID, levelNumber, score, xpEarned),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['gameProgress', GAME_ID] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
      queryClient.refetchQueries({ queryKey: ['userStats'] }); // Force immediate refetch
      toast.success('Level completed! Progress saved.');
      
      // Show badge notifications
      if (data.awardedBadges && data.awardedBadges.length > 0) {
        data.awardedBadges.forEach(badgeName => {
          toast.success(`🏆 Badge Earned: ${badgeName}!`, {
            duration: 5000,
          });
        });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to save progress');
    },
  });

  // Initialize levels
  useEffect(() => {
    const generatedLevels = generateLevels(completedLevels);
    setLevels(generatedLevels);
  }, [completedLevels]);

  // Trigger post-assessment after completing enough levels
  useEffect(() => {
    // Trigger post-assessment after completing at least 3 levels
    // Only if pre-assessment was done but post-assessment hasn't been done yet
    if (completedLevels.length >= 3 && preScore !== null && postScore === null && stage === "level-complete") {
      // Don't auto-trigger, let user click "Next Level" to trigger it
      // This prevents interrupting the user's flow
    }
  }, [completedLevels.length, preScore, postScore, stage]);

  // Use selected questions if available, otherwise fallback to empty array
  const currentPreQuestions = selectedPreAssessmentQuestions.length > 0 
    ? selectedPreAssessmentQuestions 
    : PRE_ASSESSMENT_QUESTION_POOL.slice(0, 3); // Fallback
  const currentPreQuestion = currentPreQuestions[currentQuestionIndex] || currentPreQuestions[0];
  const currentPostQuestion = POST_ASSESSMENT_QUESTIONS[currentQuestionIndex] || POST_ASSESSMENT_QUESTIONS[0];
  const currentEmail = currentLevel?.emails[currentEmailIndex];

  const handleEmailSelect = (isPhishing: boolean) => {
    if (!currentEmail || !currentLevel) return;

    const isCorrect = isPhishing === currentEmail.isPhishing;
    const newAnswers = [...levelAnswers, isCorrect];
    setLevelAnswers(newAnswers);

    // Calculate current score
    const correctCount = newAnswers.filter(a => a).length;
    const score = Math.round((correctCount / newAnswers.length) * 100);
    setLevelScore(score);

    // Move to next email or complete level
    if (currentEmailIndex < currentLevel.emails.length - 1) {
      setCurrentEmailIndex(currentEmailIndex + 1);
    } else {
      // Final score calculation
      const finalScore = Math.round((correctCount / currentLevel.emails.length) * 100);
      setLevelScore(finalScore);
      const passed = finalScore >= currentLevel.requiredScore;
      
      // Always save progress to database (even if failed, so stats update)
      if (passed) {
        // Mark this level as just completed for post-assessment trigger
        setJustCompletedLevel(currentLevel.levelNumber);
        
        // Save as completed level with XP reward
        completeLevelMutation.mutate({
          levelNumber: currentLevel.levelNumber,
          score: finalScore,
          xpEarned: currentLevel.xpReward,
        });
      } else {
        // Save as game session even if failed (for stats tracking)
        api.updateGameProgress(
          GAME_ID,
          currentLevel.levelNumber,
          finalScore,
          0, // No XP for failed level
          undefined,
          false // Not completed
        ).then(() => {
          queryClient.invalidateQueries({ queryKey: ['userStats'] });
          queryClient.refetchQueries({ queryKey: ['userStats'] }); // Force immediate refetch
        }).catch(console.error);
      }

      setStage("level-complete");
    }
  };

  const handleAssessmentAnswer = (value: string) => {
    setSelectedAnswer(value);
  };

  const calculateAssessmentScore = (answers: string[], questions: typeof PRE_ASSESSMENT_QUESTIONS): number => {
    let correct = 0;
    answers.forEach((answer, index) => {
      if (questions[index]) {
        const selectedOption = questions[index].options.find(opt => opt.value === answer);
        if (selectedOption && selectedOption.isCorrect) {
          correct++;
        }
      }
    });
    return Math.round((correct / questions.length) * 100);
  };

  // Select questions when starting pre-assessment
  const selectPreAssessmentQuestions = () => {
    if (gameProgressData) {
      const userProfile = {
        total_xp: gameProgressData.gameProgress?.xp || 0,
        level: gameProgressData.gameProgress?.level || 1,
        games_played: gameProgressData.gameProgress?.times_played || 0,
        average_score: gameProgressData.gameProgress?.highest_score || 0,
        previousAssessmentScore: preScore || undefined,
      };

      // Select 5 questions randomly based on user profile
      const selected = assessmentQuestionSelector.selectQuestions(
        PRE_ASSESSMENT_QUESTION_POOL,
        userProfile,
        5
      );
      
      setSelectedPreAssessmentQuestions(selected);
      setCurrentQuestionIndex(0);
      setPreAssessmentAnswers([]);
      setSelectedAnswer("");
    }
  };

  const handleAssessmentSubmit = async () => {
    if (stage === "pre-assessment") {
      const questions = currentPreQuestions;
      const newAnswers = [...preAssessmentAnswers, selectedAnswer];
      setPreAssessmentAnswers(newAnswers);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer("");
      } else {
        // Calculate pre-assessment score
        const score = calculateAssessmentScore(newAnswers, questions);
        setPreScore(score);

        // Get ML recommendation based on pre-assessment
        if (mlInitialized && gameProgressData) {
          try {
            const recommendation = await analyzeAssessmentAndRecommendLevel(
              {
                preAssessmentScore: score,
                postAssessmentScore: score, // Not available yet
                questionsAnswered: newAnswers.length,
                totalQuestions: questions.length
              },
              {
                total_xp: gameProgressData.gameProgress?.xp || 0,
                level: gameProgressData.gameProgress?.level || 1,
                games_played: gameProgressData.gameProgress?.times_played || 0,
                average_score: gameProgressData.gameProgress?.highest_score || 0
              },
              gameProgressData.gameProgress || null,
              gameProgressData.recentScores || []
            );
            setMlLevelRecommendation(recommendation);
            
            toast.success(
              `🎯 ML Recommendation: Start at Level ${recommendation.recommendedLevel} (${recommendation.difficulty})`,
              { duration: 5000 }
            );
          } catch (error) {
            console.error('Error getting ML recommendation:', error);
          }
        }

        setStage("level-select");
        setCurrentQuestionIndex(0);
        setSelectedAnswer("");
      }
    } else if (stage === "post-assessment") {
      const questions = POST_ASSESSMENT_QUESTIONS;
      const newAnswers = [...postAssessmentAnswers, selectedAnswer];
      setPostAssessmentAnswers(newAnswers);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer("");
      } else {
        // Calculate post-assessment score
        const score = calculateAssessmentScore(newAnswers, questions);
        setPostScore(score);
        
        // Save post-assessment score to database
        if (preScore !== null) {
          api.saveAssessment(GAME_ID, preScore, score, newAnswers.length, questions.length)
            .catch(console.error);
        }
        
        setStage("complete");
      }
    }
  };

  const handleBackToIntro = () => {
    setStage("intro");
    setCurrentQuestionIndex(0);
    setCurrentEmailIndex(0);
    setSelectedAnswer("");
    setCurrentLevel(null);
    setLevelAnswers([]);
    setLevelScore(0);
  };

  const handleLevelSelect = async (level: GameLevel) => {
    // Use ML to adjust difficulty if available
    if (mlInitialized && gameProgressData) {
      try {
        const difficulty = await getGameDifficulty(
          {
            total_xp: gameProgressData.gameProgress?.xp || 0,
            level: gameProgressData.gameProgress?.level || 1,
            games_played: gameProgressData.gameProgress?.times_played || 0,
            average_score: gameProgressData.gameProgress?.highest_score || 0
          },
          gameProgressData.gameProgress || null,
          gameProgressData.recentScores || [],
          0
        );

        // Adjust level difficulty based on ML prediction
        const adjusted = adjustLevelDifficulty(level.levelNumber, difficulty);
        
        // Find the adjusted level or use the selected one
        const adjustedLevel = levels.find(l => l.levelNumber === adjusted.adjustedLevel) || level;
        
        setCurrentLevel(adjustedLevel);
        setCurrentEmailIndex(0);
        setLevelAnswers([]);
        setLevelScore(0);
        setStage("game");

        if (adjusted.adjustedLevel !== level.levelNumber) {
          toast.info(
            `🎯 ML adjusted difficulty: Level ${adjusted.adjustedLevel} (${adjusted.difficulty})`,
            { duration: 3000 }
          );
        }
      } catch (error) {
        console.error('Error getting ML difficulty:', error);
        // Fallback to selected level
        setCurrentLevel(level);
        setCurrentEmailIndex(0);
        setLevelAnswers([]);
        setLevelScore(0);
        setStage("game");
      }
    } else {
      setCurrentLevel(level);
      setCurrentEmailIndex(0);
      setLevelAnswers([]);
      setLevelScore(0);
      setStage("game");
    }
  };

  const handleNextLevel = () => {
    if (!currentLevel) return;
    
    // Check if user has completed enough levels to trigger post-assessment
    // Account for the level that was just completed (might not be in completedLevels yet)
    const currentCompletedCount = justCompletedLevel && !completedLevels.includes(justCompletedLevel)
      ? completedLevels.length + 1
      : completedLevels.length;
    
    // Trigger post-assessment after completing at least 3 levels
    const shouldShowPostAssessment = currentCompletedCount >= 3 && preScore !== null && postScore === null;
    
    if (shouldShowPostAssessment) {
      // Clear the just completed flag
      setJustCompletedLevel(null);
      
      // Show post-assessment before continuing
      setStage("post-assessment");
      setCurrentQuestionIndex(0);
      setPostAssessmentAnswers([]);
      setSelectedAnswer("");
      return;
    }
    
    // Clear the just completed flag
    setJustCompletedLevel(null);
    
    const nextLevel = levels.find(l => l.levelNumber === currentLevel.levelNumber + 1);
    if (nextLevel && nextLevel.unlocked) {
      handleLevelSelect(nextLevel);
    } else {
      setStage("level-select");
    }
  };

  const handleRetryLevel = () => {
    if (!currentLevel) return;
    setCurrentEmailIndex(0);
    setLevelAnswers([]);
    setLevelScore(0);
    setStage("game");
  };

  // Render scenes
  if (stage === "intro") {
    return (
      <FullGame3D
        mode="intro"
        onStartAssessment={() => {
          selectPreAssessmentQuestions();
          setStage("pre-assessment");
        }}
        onBack={() => navigate("/")}
      />
    );
  }

  if (stage === "pre-assessment") {
    return (
      <GameLayout
        title="Pre-Assessment"
        subtitle="Answer these questions to help us determine the appropriate difficulty level"
        onBack={handleBackToIntro}
        showProgress={true}
        currentStep={currentQuestionIndex + 1}
        totalSteps={currentPreQuestions.length}
      >
        <div className="max-w-3xl mx-auto">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Question {currentQuestionIndex + 1} of {currentPreQuestions.length}</CardTitle>
              <CardDescription className="text-slate-300">{currentPreQuestion.question}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                {currentPreQuestion.options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2 p-4 rounded-lg border border-slate-700 bg-slate-900/50 hover:bg-slate-800/50 cursor-pointer transition-colors">
                    <RadioGroupItem value={option.value} id={`pre-${option.value}`} />
                    <Label htmlFor={`pre-${option.value}`} className="flex-1 cursor-pointer text-slate-200">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              <div className="flex gap-3">
                {currentQuestionIndex > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setCurrentQuestionIndex(currentQuestionIndex - 1);
                      setSelectedAnswer("");
                    }}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Previous
                  </Button>
                )}
                <Button 
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700" 
                  onClick={handleAssessmentSubmit}
                  disabled={!selectedAnswer}
                >
                  {currentQuestionIndex < currentPreQuestions.length - 1 ? "Next Question" : "Continue to Levels"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </GameLayout>
    );
  }

  if (stage === "level-select") {
    if (progressLoading) {
      return (
        <GameLayout
          title="Loading..."
          subtitle="Loading your progress"
          onBack={handleBackToIntro}
        >
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </GameLayout>
      );
    }

    return (
      <GameLayout
        title="Select a Level"
        subtitle="Choose a level to test your phishing detection skills"
        onBack={handleBackToIntro}
        showXP={true}
        xp={totalXP}
      >
        <LevelSelect
          levels={levels}
          completedLevels={completedLevels}
          currentXP={totalXP}
          onSelectLevel={handleLevelSelect}
          mlRecommendation={mlLevelRecommendation}
          preAssessmentScore={preScore}
        />
      </GameLayout>
    );
  }

  if (stage === "game" && currentLevel && currentEmail) {
    return (
      <PhishingGameSimulation
        key={`${currentLevel.levelNumber}-${currentEmailIndex}-${currentEmail.id}`}
        item={currentEmail}
        level={currentLevel.levelNumber}
        itemIndex={currentEmailIndex}
        totalItems={currentLevel.emails.length}
        score={levelScore}
        onSelect={handleEmailSelect}
        timeLimit={currentLevel.difficulty === "expert" ? 60 : currentLevel.difficulty === "hard" ? 90 : undefined}
      />
    );
  }

  if (stage === "level-complete" && currentLevel) {
    return (
      <GameLayout
        title={`Level ${currentLevel.levelNumber} ${levelScore >= currentLevel.requiredScore ? "Complete!" : "Failed"}`}
        subtitle={levelScore >= currentLevel.requiredScore 
          ? `Congratulations! You've completed Level ${currentLevel.levelNumber}` 
          : `You need ${currentLevel.requiredScore}% to pass. Try again!`}
        showLevel={true}
        level={currentLevel.levelNumber}
        showScore={true}
        score={levelScore}
        showXP={true}
        xp={totalXP}
      >
        <div className="max-w-4xl mx-auto">
          <LevelComplete
            levelNumber={currentLevel.levelNumber}
            score={levelScore}
            requiredScore={currentLevel.requiredScore}
            xpEarned={levelScore >= currentLevel.requiredScore ? currentLevel.xpReward : 0}
            correctAnswers={levelAnswers.filter(a => a).length}
            totalEmails={currentLevel.emails.length}
            onNextLevel={handleNextLevel}
            onRetry={handleRetryLevel}
            onLevelSelect={() => setStage("level-select")}
            isLastLevel={currentLevel.levelNumber === 50}
          />
        </div>
      </GameLayout>
    );
  }

  if (stage === "post-assessment") {
    return (
      <GameLayout
        title="Post-Assessment"
        subtitle="Answer these questions to measure your improvement after playing the game"
        showProgress={true}
        currentStep={currentQuestionIndex + 1}
        totalSteps={POST_ASSESSMENT_QUESTIONS.length}
        showXP={true}
        xp={totalXP}
      >
        <div className="max-w-3xl mx-auto">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Question {currentQuestionIndex + 1} of {POST_ASSESSMENT_QUESTIONS.length}</CardTitle>
              <CardDescription className="text-slate-300">{currentPostQuestion.question}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer}>
                {currentPostQuestion.options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2 p-4 rounded-lg border border-slate-700 bg-slate-900/50 hover:bg-slate-800/50 cursor-pointer transition-colors">
                    <RadioGroupItem value={option.value} id={`post-${option.value}`} />
                    <Label htmlFor={`post-${option.value}`} className="flex-1 cursor-pointer text-slate-200">
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              <div className="flex gap-3">
                {currentQuestionIndex > 0 && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setCurrentQuestionIndex(currentQuestionIndex - 1);
                      setSelectedAnswer("");
                    }}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Previous
                  </Button>
                )}
                <Button 
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700" 
                  onClick={handleAssessmentSubmit}
                  disabled={!selectedAnswer}
                >
                  {currentQuestionIndex < POST_ASSESSMENT_QUESTIONS.length - 1 ? "Next Question" : "Submit Assessment"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </GameLayout>
    );
  }

  if (stage === "complete") {
    return (
      <Completion3DFull 
        preScore={preScore} 
        postScore={postScore}
        onPlayAgain={handleBackToIntro}
        onReturnToDashboard={() => navigate("/")}
      />
    );
  }

  return null;
};

export default PhishingDetective;
