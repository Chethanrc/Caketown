import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Play, Volume2, RefreshCw } from 'lucide-react';
import logoImg from '../assets/images/regenerated_image_1782581032514.jpg';

export default function WelcomeVoice() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioStarted = useRef(false);

  // Load and cache Speech Synthesis Voices
  useEffect(() => {
    // Check if the greeting was already played in this browser session
    const played = sessionStorage.getItem('caketown_greeting_played');
    if (!played) {
      setShowOverlay(true);
    }

    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;

      return () => {
        window.speechSynthesis.onvoiceschanged = null;
      };
    }
  }, []);

  const playChimeMelody = (ctx: AudioContext) => {
    try {
      // Bright, happy major arpeggio bakery bell (C5, E5, G5, C6)
      const notes = [523.25, 659.25, 783.99, 1046.50];
      const noteDuration = 0.5;
      const spacing = 0.12;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscType = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.type = oscType as OscillatorType;
        const gainNode = ctx.createGain();

        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * spacing);

        // Warm volume envelope
        gainNode.gain.setValueAtTime(0, ctx.currentTime + idx * spacing);
        gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + idx * spacing + 0.03);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * spacing + noteDuration);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * spacing);
        osc.stop(ctx.currentTime + idx * spacing + noteDuration);
      });
    } catch (e) {
      console.warn('Bell chime failed:', e);
    }
  };

  const triggerAudio = () => {
    // 1. Play Chime Melody (using user-initiated AudioContext)
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        if (ctx.state === 'suspended') {
          ctx.resume().then(() => {
            playChimeMelody(ctx);
          });
        } else {
          playChimeMelody(ctx);
        }
      }
    } catch (e) {
      console.warn('AudioContext failed:', e);
    }

    // 2. Play Speech Synthesis (warm welcoming voice)
    if ('speechSynthesis' in window) {
      try {
        // Cancel any ongoing speaking to prevent bugs in same-tick queueing
        window.speechSynthesis.cancel();
        setIsSpeaking(true);

        // Brief delay bypasses browser-specific cancel issues in Chromium/WebKit
        setTimeout(() => {
          const text = "Welcome to CakeTown bakery!";
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'en-US';

          // Retrieve warm English voice
          const activeVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
          const preferredVoice = activeVoices.find(voice => 
            voice.lang.startsWith('en') && 
            (voice.name.toLowerCase().includes('google') || 
             voice.name.toLowerCase().includes('natural') || 
             voice.name.toLowerCase().includes('female') || 
             voice.name.toLowerCase().includes('zira') || 
             voice.name.toLowerCase().includes('samantha'))
          ) || activeVoices.find(voice => voice.lang.startsWith('en')) || activeVoices[0];

          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }

          utterance.rate = 0.88; // Sweet, slower, warm welcoming speed
          utterance.pitch = 1.12; // Cheerful, smiling pitch

          utterance.onend = () => {
            setIsSpeaking(false);
          };

          utterance.onerror = () => {
            setIsSpeaking(false);
          };

          window.speechSynthesis.speak(utterance);
        }, 120);
      } catch (e) {
        console.warn('Speech synthesis failed:', e);
        setIsSpeaking(false);
      }
    }
  };

  const handleEnter = () => {
    triggerAudio();
    sessionStorage.setItem('caketown_greeting_played', 'true');
    setShowOverlay(false);
  };

  return (
    <>
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-amber-950/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-amber-200/30 bg-gradient-to-b from-amber-50 to-white p-8 text-center shadow-2xl shadow-black/40"
            >
              {/* Soft decorative background circles */}
              <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-amber-200/20 blur-xl" />
              <div className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-amber-300/10 blur-xl" />

              <div className="relative z-10 flex flex-col items-center">
                {/* Bakery Logo */}
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full overflow-hidden bg-amber-950 shadow-md shadow-amber-500/20">
                  <img 
                    src={logoImg} 
                    alt="Cake Town Logo" 
                    className="h-full w-full object-cover animate-bounce"
                    style={{ animationDuration: '3.5s' }}
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Title & Subtitle */}
                <h2 className="font-serif text-2xl font-bold text-amber-950">
                  Cake<span className="text-amber-500">Town</span> Bakery
                </h2>
                <p className="mt-2 font-sans text-xs uppercase tracking-widest text-amber-700/80 font-medium">
                  Artisanal Confectionery
                </p>

                <div className="my-6 h-[1px] w-12 bg-amber-200" />

                {/* Greeting Instruction */}
                <p className="font-sans text-sm leading-relaxed text-amber-900/80">
                  Step inside to hear our sweet welcoming greeting and explore delicious artisanal bakes.
                </p>

                {/* User Interaction Button */}
                <button
                  id="enter-caketown-btn"
                  onClick={handleEnter}
                  className="group mt-8 flex w-full items-center justify-center gap-2.5 rounded-full bg-amber-500 py-3.5 px-6 font-sans text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition-all duration-300 hover:bg-amber-600 hover:shadow-amber-600/30 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-current transition-transform group-hover:scale-110" />
                  <span>Listen & Enter</span>
                  <Sparkles className="h-3.5 w-3.5 text-amber-100" />
                </button>

                <button
                  onClick={() => {
                    sessionStorage.setItem('caketown_greeting_played', 'true');
                    setShowOverlay(false);
                  }}
                  className="mt-4 font-sans text-xs text-amber-900/40 hover:text-amber-900/60 transition-colors"
                >
                  Skip greeting, just explore
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Audio Play Trigger Widget */}
      {!showOverlay && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-6 right-6 z-[45] flex items-center gap-2"
        >
          <button
            onClick={triggerAudio}
            disabled={isSpeaking}
            className={`group flex h-11 items-center gap-2 rounded-full border border-amber-200 bg-amber-50/95 px-3.5 text-amber-950 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-amber-100/90 hover:scale-[1.04] active:scale-[0.96] ${
              isSpeaking ? 'animate-pulse border-amber-400 bg-amber-100' : ''
            }`}
            title="Hear Welcome Greeting"
          >
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm">
              <Volume2 className={`h-3 w-3 ${isSpeaking ? 'animate-bounce' : ''}`} />
            </div>
            <span className="font-sans text-[10px] font-bold uppercase tracking-wider">
              {isSpeaking ? 'Speaking...' : 'Hear Welcome'}
            </span>
            <Sparkles className="h-3 w-3 text-amber-600 animate-pulse" />
          </button>

          <button
            onClick={() => setShowOverlay(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-200 bg-white/95 text-amber-800 shadow-lg backdrop-blur-md hover:bg-amber-50 transition-all hover:scale-[1.04] active:scale-[0.96]"
            title="Show Welcome Portal"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </>
  );
}
