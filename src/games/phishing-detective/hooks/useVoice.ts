import { useState, useEffect, useRef, useCallback } from 'react';

interface UseVoiceOptions {
  enabled?: boolean;
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

export function useVoice(options: UseVoiceOptions = {}) {
  const {
    enabled = true,
    language = 'en-US',
    rate = 1.0,
    pitch = 1.0,
    volume = 1.0,
  } = options;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check browser support and load voices
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsSupported(
        'speechSynthesis' in window &&
        ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
      );
      
      speechSynthesisRef.current = window.speechSynthesis;
      
      // Load voices (some browsers need this)
      const loadVoices = () => {
        if (speechSynthesisRef.current) {
          speechSynthesisRef.current.getVoices();
        }
      };
      
      loadVoices();
      if (speechSynthesisRef.current.onvoiceschanged !== undefined) {
        speechSynthesisRef.current.onvoiceschanged = loadVoices;
      }
      
      // Initialize Speech Recognition
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = language;
        
        recognition.onstart = () => {
          setIsListening(true);
          setError(null);
        };
        
        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const transcript = event.results[0][0].transcript;
          setTranscript(transcript);
          setIsListening(false);
        };
        
        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          setError(event.error);
          setIsListening(false);
        };
        
        recognition.onend = () => {
          setIsListening(false);
        };
        
        recognitionRef.current = recognition;
      }
    }
  }, [language]);

  // Get female voice
  const getFemaleVoice = useCallback(() => {
    if (!speechSynthesisRef.current) return null;
    
    const voices = speechSynthesisRef.current.getVoices();
    
    // Prefer female voices - common female voice names
    const femaleVoiceNames = [
      'Samantha', 'Victoria', 'Karen', 'Fiona', 'Tessa', 'Samantha',
      'Alex', 'Samantha', 'Victoria', 'Karen', 'Fiona', 'Tessa',
      'Google UK English Female', 'Microsoft Zira', 'Microsoft Hazel',
      'Samantha', 'Victoria', 'Karen', 'Fiona', 'Tessa'
    ];
    
    // Try to find a female voice
    for (const name of femaleVoiceNames) {
      const voice = voices.find(v => 
        v.name.includes(name) || 
        v.name.toLowerCase().includes('female') ||
        (v.name.includes('Samantha') || v.name.includes('Victoria') || v.name.includes('Karen'))
      );
      if (voice) return voice;
    }
    
    // Fallback: find any voice that sounds female (pitch-based selection)
    const femaleVoices = voices.filter(v => {
      const name = v.name.toLowerCase();
      return name.includes('female') || 
             name.includes('samantha') || 
             name.includes('victoria') || 
             name.includes('karen') ||
             name.includes('fiona') ||
             name.includes('tessa') ||
             name.includes('zira') ||
             name.includes('hazel');
    });
    
    if (femaleVoices.length > 0) {
      return femaleVoices[0];
    }
    
    // Last resort: return first available voice
    return voices.length > 0 ? voices[0] : null;
  }, []);

  // Speak text
  const speak = useCallback((text: string, options?: {
    rate?: number;
    pitch?: number;
    volume?: number;
    onEnd?: () => void;
    useFemaleVoice?: boolean;
  }) => {
    if (!enabled || !isSupported || !speechSynthesisRef.current) {
      return;
    }

    // Cancel any ongoing speech
    speechSynthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    
    // Use optimized settings for clear female voice
    utterance.rate = options?.rate ?? 0.95; // Slightly slower for clarity
    utterance.pitch = options?.pitch ?? 1.1; // Slightly higher pitch for female voice
    utterance.volume = options?.volume ?? 1.0;

    // Set female voice if requested
    if (options?.useFemaleVoice !== false) {
      const femaleVoice = getFemaleVoice();
      if (femaleVoice) {
        utterance.voice = femaleVoice;
      }
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setError(null);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      options?.onEnd?.();
    };

    utterance.onerror = (event) => {
      setError(event.error);
      setIsSpeaking(false);
    };

    currentUtteranceRef.current = utterance;
    speechSynthesisRef.current.speak(utterance);
  }, [enabled, isSupported, language, getFemaleVoice]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (speechSynthesisRef.current) {
      speechSynthesisRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  // Start listening
  const startListening = useCallback(() => {
    if (!enabled || !isSupported || !recognitionRef.current) {
      setError('Speech recognition not supported or not enabled');
      return;
    }

    try {
      recognitionRef.current.start();
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error('Failed to start listening');
      setError(error.message);
    }
  }, [enabled, isSupported]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  return {
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    isSpeaking,
    isListening,
    transcript,
    error,
    isSupported,
  };
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}

