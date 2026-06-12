import { useState, useCallback, useRef } from 'react';

const GOOGLE_TTS = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en';

export function useSpeech() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'speaking' | 'error'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number>(0);

  const speakGoogleTTS = useCallback((text: string): Promise<boolean> => {
    return new Promise(resolve => {
      const url = `${GOOGLE_TTS}&q=${encodeURIComponent(text)}`;
      const audio = new Audio(url);
      audioRef.current = audio;

      let resolved = false;
      audio.onplay = () => {
        if (!resolved) { resolved = true; setStatus('speaking'); resolve(true); }
      };
      audio.onended = () => setStatus('idle');
      audio.onerror = () => {
        if (!resolved) { resolved = true; resolve(false); }
      };

      audio.play().catch(() => {
        if (!resolved) { resolved = true; resolve(false); }
      });

      setTimeout(() => {
        if (!resolved) { resolved = true; resolve(false); }
      }, 2500);
    });
  }, []);

  const speakWebSpeech = useCallback((text: string): boolean => {
    if (!('speechSynthesis' in window)) return false;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.85;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const enVoice = voices.find(v => v.lang.startsWith('en'));
    if (enVoice) utterance.voice = enVoice;

    utterance.onstart = () => setStatus('speaking');
    utterance.onend = () => setStatus('idle');
    utterance.onerror = () => {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 2000);
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }, []);

  const speak = useCallback(async (text: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    clearTimeout(timerRef.current);
    setStatus('loading');

    // 1. Try local speechSynthesis first (instant if voice pack installed)
    if (speakWebSpeech(text)) return;

    // 2. Fall back to Google TTS (needs VPN)
    const ok = await speakGoogleTTS(text);
    if (!ok) {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 2000);
    }
  }, [speakWebSpeech, speakGoogleTTS]);

  return { speak, status };
}
