import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { GameStage, LawImpact } from "./types";
import { analyzeLaw } from "./utils/lawAnalyzer";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { IntroScene3D, LawInput3D, CharacterExplanation3D } from "./components";

const GAME_ID = "legislation-architect";

const LegislationArchitect = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<GameStage>("intro");
  const [lawText, setLawText] = useState("");
  const [currentImpact, setCurrentImpact] = useState<LawImpact | null>(null);

  // Load game progress from database
  const { data: gameProgressData } = useQuery({
    queryKey: ['gameProgress', GAME_ID],
    queryFn: () => api.getGameProgress(GAME_ID),
  });

  const lawsAnalyzed = gameProgressData?.gameProgress?.times_played || 0;
  const totalXP = gameProgressData?.gameProgress?.xp || 0;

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

  const handleAnalyzeLaw = (law: string) => {
    setLawText(law);
    const impact = analyzeLaw(law);
    setCurrentImpact(impact);
    
    // Calculate score based on impact analysis quality
    // Score based on how comprehensive the analysis is (length of impact descriptions)
    const analysisQuality = (
      impact.realLifeImpact.length +
      impact.ethicalConsiderations.length +
      impact.digitalRightsEffects.length
    ) / 100; // Normalize by dividing by 100
    const score = Math.min(100, Math.max(60, 60 + Math.floor(analysisQuality)));
    const xpEarned = 30; // Base XP for analyzing a law
    
    // Save to database
    saveGameSessionMutation.mutate({ score, xpEarned });
    
    setStage("explanation");
  };

  const handleNextLaw = () => {
    setLawText("");
    setCurrentImpact(null);
    setStage("game");
  };

  const handleBackToInput = () => {
    setStage("game");
  };

  // Intro stage
  if (stage === "intro") {
    return (
      <IntroScene3D onStart={() => setStage("game")} onBack={() => navigate("/")} />
    );
  }

  // Law input stage
  if (stage === "game") {
    return (
      <LawInput3D 
        onAnalyze={handleAnalyzeLaw}
        onBack={() => setStage("intro")}
      />
    );
  }

  // Explanation stage
  if (stage === "explanation" && currentImpact && lawText) {
    return (
      <CharacterExplanation3D
        lawText={lawText}
        impact={currentImpact}
        onNext={handleNextLaw}
        onBack={handleBackToInput}
      />
    );
  }

  return null;
};

export default LegislationArchitect;
