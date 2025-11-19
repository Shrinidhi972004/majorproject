import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Shield, Zap, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface GameLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showProgress?: boolean;
  currentStep?: number;
  totalSteps?: number;
  showXP?: boolean;
  xp?: number;
  showLevel?: boolean;
  level?: number;
  showScore?: boolean;
  score?: number;
  showEmailProgress?: boolean;
  emailIndex?: number;
  totalEmails?: number;
}

export default function GameLayout({
  children,
  title,
  subtitle,
  onBack,
  showProgress = false,
  currentStep,
  totalSteps,
  showXP = false,
  xp = 0,
  showLevel = false,
  level,
  showScore = false,
  score,
  showEmailProgress = false,
  emailIndex,
  totalEmails,
}: GameLayoutProps) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Consistent Header */}
      <header className="bg-slate-900/95 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onBack}
                  className="text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              )}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">{title}</h1>
                  {subtitle && (
                    <p className="text-xs text-slate-400">{subtitle}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {showLevel && level && (
                <Badge variant="outline" className="bg-slate-800/50 border-slate-600 text-slate-300">
                  Level {level}
                </Badge>
              )}
              {showEmailProgress && emailIndex !== undefined && totalEmails !== undefined && (
                <Badge variant="outline" className="bg-slate-800/50 border-slate-600 text-slate-300">
                  Email {emailIndex + 1} / {totalEmails}
                </Badge>
              )}
              {showScore && score !== undefined && (
                <Badge variant="outline" className="bg-green-900/30 border-green-600/50 text-green-400">
                  Score: {score}%
                </Badge>
              )}
              {showXP && (
                <Badge variant="outline" className="bg-yellow-900/30 border-yellow-600/50 text-yellow-400">
                  <Zap className="h-3 w-3 mr-1" />
                  {xp} XP
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/")}
                className="text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <Home className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          {showProgress && currentStep !== undefined && totalSteps !== undefined && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Progress</span>
                <span>{currentStep} of {totalSteps}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 transition-all duration-300"
                  style={{ width: `${(currentStep / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

