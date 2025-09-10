'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

interface SpeechSynthesisOptions {
  text: string;
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  voice?: SpeechSynthesisVoice | null;
}

interface UseSpeechSynthesisProps {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: SpeechSynthesisErrorEvent) => void;
}

export function useSpeechSynthesis({
  onStart,
  onEnd,
  onError
}: UseSpeechSynthesisProps = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check browser support and load voices
  useEffect(() => {
    const speechSynthesis = window.speechSynthesis;
    setIsSupported(!!speechSynthesis);

    if (speechSynthesis) {
      const updateVoices = () => {
        setVoices(speechSynthesis.getVoices());
      };

      updateVoices();
      speechSynthesis.onvoiceschanged = updateVoices;

      return () => {
        speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const speak = useCallback((options: SpeechSynthesisOptions) => {
    if (!isSupported || !window.speechSynthesis) {
      console.error('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(options.text);
    utteranceRef.current = utterance;

    // Set voice based on language or specific voice
    if (options.voice) {
      utterance.voice = options.voice;
    } else if (options.language) {
      const voice = voices.find(v => 
        v.lang.startsWith(options.language!) || 
        v.lang.includes(options.language!)
      );
      if (voice) {
        utterance.voice = voice;
      }
    }

    // Set speech parameters
    utterance.rate = options.rate || 1;
    utterance.pitch = options.pitch || 1;
    utterance.volume = options.volume || 1;
    utterance.lang = options.language || 'en-US';

    // Event handlers
    utterance.onstart = () => {
      setIsSpeaking(true);
      if (onStart) onStart();
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      utteranceRef.current = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (event) => {
      setIsSpeaking(false);
      utteranceRef.current = null;
      console.error('Speech synthesis error:', event);
      if (onError) onError(event);
    };

    // Start speaking
    window.speechSynthesis.speak(utterance);
  }, [isSupported, voices, onStart, onEnd, onError]);

  const pause = useCallback(() => {
    if (window.speechSynthesis && isSpeaking) {
      window.speechSynthesis.pause();
    }
  }, [isSpeaking]);

  const resume = useCallback(() => {
    if (window.speechSynthesis && isSpeaking) {
      window.speechSynthesis.resume();
    }
  }, [isSpeaking]);

  const cancel = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      utteranceRef.current = null;
    }
  }, []);

  // Get voices for a specific language
  const getVoicesForLanguage = useCallback((language: string) => {
    return voices.filter(voice => 
      voice.lang.startsWith(language) || voice.lang.includes(language)
    );
  }, [voices]);

  // Get preferred voice for a language
  const getPreferredVoice = useCallback((language: string) => {
    const languageVoices = getVoicesForLanguage(language);
    
    // Prefer local voices over remote
    const localVoice = languageVoices.find(voice => voice.localService);
    if (localVoice) return localVoice;
    
    // Return first available voice for the language
    return languageVoices[0] || null;
  }, [getVoicesForLanguage]);

  return {
    speak,
    pause,
    resume,
    cancel,
    isSpeaking,
    isSupported,
    voices,
    getVoicesForLanguage,
    getPreferredVoice
  };
}
