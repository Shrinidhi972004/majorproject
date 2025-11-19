import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { GameStage, LegalCase, AssessmentQuestion } from "./types";
import { PRE_ASSESSMENT_QUESTIONS, POST_ASSESSMENT_QUESTIONS } from "./constants";
import { loadCases, getRandomCase } from "./utils/caseLoader";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Courtroom3D, CasePresentation3D, JudgmentInterface3D, JudgmentExplanation3D } from "./components";

const GAME_ID = "cyber-judge";

const CyberJudge = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<GameStage>("intro");
  const [currentCase, setCurrentCase] = useState<LegalCase | null>(null);
  const [userVerdict, setUserVerdict] = useState<"guilty" | "not-guilty" | null>(null);
  const [usedCaseIds, setUsedCaseIds] = useState<string[]>([]);
  
  // Assessment state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [preAssessmentAnswers, setPreAssessmentAnswers] = useState<string[]>([]);
  const [postAssessmentAnswers, setPostAssessmentAnswers] = useState<string[]>([]);
  const [preScore, setPreScore] = useState<number | null>(null);
  const [postScore, setPostScore] = useState<number | null>(null);
  
  // Track cases judged in this session (for post-assessment trigger)
  const [sessionCasesJudged, setSessionCasesJudged] = useState(0);

  // Load game progress from database
  const { data: gameProgressData } = useQuery({
    queryKey: ['gameProgress', GAME_ID],
    queryFn: () => api.getGameProgress(GAME_ID),
  });

  const casesJudged = gameProgressData?.gameProgress?.times_played || 0;
  const totalXP = gameProgressData?.gameProgress?.xp || 0;

  // Calculate correct judgments from completed levels (each case is a level)
  const correctJudgments = gameProgressData?.completedLevelsDetails?.filter(
    cl => cl.score >= 50 // Assuming 50% is passing for correct judgment
  ).length || 0;

  // Save game session mutation
  const saveGameSessionMutation = useMutation({
    mutationFn: ({ score, xpEarned }: { score: number; xpEarned: number }) =>
      api.updateGameProgress(GAME_ID, 1, score, xpEarned, undefined, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gameProgress', GAME_ID] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to save progress');
    },
  });

  const loadNewCase = () => {
    const newCase = getRandomCase(usedCaseIds);
    if (newCase) {
      setCurrentCase(newCase);
      setUsedCaseIds(prev => [...prev, newCase.id]);
    } else {
      // All cases used, reset
      setUsedCaseIds([]);
      const resetCase = getRandomCase([]);
      if (resetCase) {
        setCurrentCase(resetCase);
        setUsedCaseIds([resetCase.id]);
      }
    }
  };

  const calculateAssessmentScore = (answers: string[], questions: AssessmentQuestion[]): number => {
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

  const handleAssessmentSubmit = async () => {
    if (stage === "pre-assessment") {
      const questions = PRE_ASSESSMENT_QUESTIONS;
      
      // Validate we have a selected answer
      if (!selectedAnswer) {
        return;
      }
      
      const newAnswers = [...preAssessmentAnswers, selectedAnswer];
      setPreAssessmentAnswers(newAnswers);

      // Check if there are more questions
      if (currentQuestionIndex < questions.length - 1) {
        // Move to next question
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer("");
      } else {
        // All questions answered - calculate score and proceed to game
        const score = calculateAssessmentScore(newAnswers, questions);
        setPreScore(score);
        
        console.log(`Pre-assessment complete: ${newAnswers.length}/${questions.length} questions answered, score: ${score}%`);
        
        // Save pre-assessment score
        await api.saveAssessment(GAME_ID, score, undefined, newAnswers.length, questions.length).catch(console.error);
        
        // Proceed to gameplay
        setStage("case-presentation");
        loadNewCase();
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
        const score = calculateAssessmentScore(newAnswers, questions);
        setPostScore(score);
        
        // Save post-assessment score
        if (preScore !== null) {
          await api.saveAssessment(GAME_ID, preScore, score, newAnswers.length, questions.length).catch(console.error);
        }
        
        setStage("complete");
      }
    }
  };

  const handleStartGame = () => {
    setStage("pre-assessment");
    setCurrentQuestionIndex(0);
    setPreAssessmentAnswers([]);
    setSelectedAnswer("");
    setSessionCasesJudged(0); // Reset session counter
  };

  const handleMakeJudgment = () => {
    setStage("judgment");
  };

  const handleJudgment = (verdict: "guilty" | "not-guilty") => {
    setUserVerdict(verdict);
    
    if (currentCase) {
      const isCorrect = verdict === currentCase.correctVerdict;
      const score = isCorrect ? 100 : 0;
      const xpEarned = isCorrect ? 50 : 10; // XP for correct/incorrect judgment
      
      // Save to database
      saveGameSessionMutation.mutate({ score, xpEarned });
      
      // Also save as completed level if correct
      if (isCorrect) {
        api.completeLevel(GAME_ID, casesJudged + 1, score, xpEarned).catch(console.error);
        // Increment session cases counter
        setSessionCasesJudged(prev => prev + 1);
      }
    }
    
    setStage("explanation");
  };

  const handleNextCase = () => {
    setUserVerdict(null);
    loadNewCase();
    setStage("case-presentation");
  };

  const handleCompleteGame = () => {
    // After completing cases, show post-assessment
    setStage("post-assessment");
    setCurrentQuestionIndex(0);
    setPostAssessmentAnswers([]);
    setSelectedAnswer("");
  };

  const calculateImprovement = (): number => {
    if (preScore !== null && postScore !== null) {
      return postScore - preScore;
    }
    return 0;
  };

  const currentPreQuestion = PRE_ASSESSMENT_QUESTIONS[currentQuestionIndex] || PRE_ASSESSMENT_QUESTIONS[0];
  const currentPostQuestion = POST_ASSESSMENT_QUESTIONS[currentQuestionIndex] || POST_ASSESSMENT_QUESTIONS[0];

  // Intro stage
  if (stage === "intro") {
    return <Courtroom3D onStart={handleStartGame} onBack={() => navigate("/")} />;
  }

  // Pre-assessment stage
  if (stage === "pre-assessment") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
        <div className="max-w-3xl mx-auto">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Pre-Assessment</CardTitle>
              <CardDescription className="text-slate-300">
                Answer these questions to help us determine your starting level
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-sm text-slate-400 mb-4">
                Question {currentQuestionIndex + 1} of {PRE_ASSESSMENT_QUESTIONS.length}
              </div>
              <div className="text-lg text-white mb-6">{currentPreQuestion.question}</div>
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
                      setSelectedAnswer(preAssessmentAnswers[currentQuestionIndex - 1] || "");
                    }}
                  >
                    Previous
                  </Button>
                )}
                <Button
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600"
                  onClick={handleAssessmentSubmit}
                  disabled={!selectedAnswer}
                >
                  {currentQuestionIndex < PRE_ASSESSMENT_QUESTIONS.length - 1 ? "Next Question" : "Start Game"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Case presentation stage
  if (stage === "case-presentation" && currentCase) {
    return (
      <CasePresentation3D
        legalCase={currentCase}
        onMakeJudgment={handleMakeJudgment}
        onBack={() => setStage("intro")}
      />
    );
  }

  // Judgment stage
  if (stage === "judgment" && currentCase) {
    return (
      <JudgmentInterface3D
        legalCase={currentCase}
        onJudgment={handleJudgment}
        onBack={() => setStage("case-presentation")}
      />
    );
  }

  // Explanation stage
  if (stage === "explanation" && currentCase && userVerdict) {
    return (
      <JudgmentExplanation3D
        legalCase={currentCase}
        userVerdict={userVerdict}
        onNextCase={() => {
          // After completing at least 3 cases in this session, show post-assessment
          if (sessionCasesJudged >= 3 && preScore !== null && postScore === null) {
            handleCompleteGame();
          } else {
            handleNextCase();
          }
        }}
        onBack={() => setStage("judgment")}
      />
    );
  }

  // Post-assessment stage
  if (stage === "post-assessment") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
        <div className="max-w-3xl mx-auto">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Post-Assessment</CardTitle>
              <CardDescription className="text-slate-300">
                Answer these questions to measure your improvement
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-sm text-slate-400 mb-4">
                Question {currentQuestionIndex + 1} of {POST_ASSESSMENT_QUESTIONS.length}
              </div>
              <div className="text-lg text-white mb-6">{currentPostQuestion.question}</div>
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
                      setSelectedAnswer(postAssessmentAnswers[currentQuestionIndex - 1] || "");
                    }}
                  >
                    Previous
                  </Button>
                )}
                <Button
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600"
                  onClick={handleAssessmentSubmit}
                  disabled={!selectedAnswer}
                >
                  {currentQuestionIndex < POST_ASSESSMENT_QUESTIONS.length - 1 ? "Next Question" : "View Results"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Complete stage with improvement display
  if (stage === "complete") {
    const improvement = calculateImprovement();
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
        <div className="max-w-3xl mx-auto">
          <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Assessment Complete!</CardTitle>
              <CardDescription className="text-slate-300">
                Here's how you improved
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700">
                  <div className="text-sm text-slate-400 mb-2">Pre-Assessment Score</div>
                  <div className="text-3xl font-bold text-white">{preScore}%</div>
                </div>
                <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-700">
                  <div className="text-sm text-slate-400 mb-2">Post-Assessment Score</div>
                  <div className="text-3xl font-bold text-white">{postScore}%</div>
                </div>
              </div>
              
              <div className="p-8 rounded-lg bg-gradient-to-r from-purple-600/20 to-indigo-600/20 border border-purple-500/50 text-center">
                <div className="text-sm text-slate-300 mb-4 uppercase tracking-wide">Your Improvement</div>
                <div className={`text-7xl font-bold ${improvement >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {improvement >= 0 ? '+' : ''}{improvement}%
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStage("intro");
                    setPreScore(null);
                    setPostScore(null);
                    setPreAssessmentAnswers([]);
                    setPostAssessmentAnswers([]);
                  }}
                  className="flex-1"
                >
                  Play Again
                </Button>
                <Button
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600"
                  onClick={() => navigate("/")}
                >
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
};

export default CyberJudge;
