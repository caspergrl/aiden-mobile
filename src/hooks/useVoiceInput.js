import { useState, useCallback } from 'react';

let SpeechModule = null;
let useSpeechEvent = () => {};

try {
  const sr = require('expo-speech-recognition');
  SpeechModule = sr.ExpoSpeechRecognitionModule;
  useSpeechEvent = sr.useSpeechRecognitionEvent;
} catch {
  // Native module not available in Expo Go — voice input disabled
}

export function useVoiceInput(onFinalResult) {
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');

  useSpeechEvent('result', (event) => {
    const transcript = event.results[0]?.transcript ?? '';
    if (event.isFinal) {
      setInterimText('');
      onFinalResult(transcript);
    } else {
      setInterimText(transcript);
    }
  });

  useSpeechEvent('end', () => {
    setListening(false);
    setInterimText('');
  });

  useSpeechEvent('error', () => {
    setListening(false);
    setInterimText('');
  });

  const toggle = useCallback(async () => {
    if (!SpeechModule) return;
    if (listening) {
      SpeechModule.stop();
      return;
    }
    const { granted } = await SpeechModule.requestPermissionsAsync();
    if (!granted) return;
    setListening(true);
    SpeechModule.start({ lang: 'en-US', interimResults: true });
  }, [listening]);

  const available = SpeechModule !== null;

  return { listening, interimText, toggle, available };
}
