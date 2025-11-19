import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Volume2, VolumeX, X } from 'lucide-react';
import { useVoice } from '../hooks/useVoice';

interface VoiceControlsProps {
  textToRead?: string;
  enabled?: boolean;
}

export default function VoiceControls({
  textToRead,
  enabled = true,
}: VoiceControlsProps) {
  const { speak, stopSpeaking, isSpeaking, isSupported } = useVoice({ 
    enabled,
    rate: 0.95, // Slightly slower for clarity
    pitch: 1.1, // Slightly higher for female voice
    volume: 1.0
  });
  const [isExpanded, setIsExpanded] = useState(false);

  if (!isSupported) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isExpanded ? (
        <Button
          onClick={() => setIsExpanded(true)}
          className="h-12 w-12 rounded-full bg-purple-600 hover:bg-purple-700 shadow-lg"
          size="icon"
        >
          <Volume2 className="h-5 w-5" />
        </Button>
      ) : (
        <Card className="bg-slate-800/95 backdrop-blur-sm border-slate-700 shadow-xl w-80">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-white">Voice Controls</h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-slate-400 hover:text-white"
                onClick={() => setIsExpanded(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Button
                  variant={isSpeaking ? "destructive" : "default"}
                  size="sm"
                  onClick={() => {
                    if (isSpeaking) {
                      stopSpeaking();
                    } else if (textToRead) {
                      speak(textToRead, {
                        useFemaleVoice: true,
                        rate: 0.95,
                        pitch: 1.1
                      });
                    }
                  }}
                  className="flex-1"
                  disabled={!textToRead}
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="h-4 w-4 mr-2" />
                      Stop Reading
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 mr-2" />
                      Read Aloud
                    </>
                  )}
                </Button>
              </div>

            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

