"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Crown,
  Headphones,
  Lock,
  Moon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import type { FlashcardItem } from "@/lib/learning/flashcards-data";

interface AudioFlashcardPlayerProps {
  deck: FlashcardItem[];
  isPremium: boolean;
}

const FREE_AUDIO_LIMIT = 5;

export function AudioFlashcardPlayer({ deck, isPremium }: AudioFlashcardPlayerProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState<"idle" | "question" | "think" | "answer">("idle");
  const [thinkSecLeft, setThinkSecLeft] = useState(4);
  const [rate, setRate] = useState<number>(1.0);
  const [pauseSec, setPauseSec] = useState<number>(4);
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [supported] = useState<boolean>(() =>
    typeof window !== "undefined" ? "speechSynthesis" in window : true
  );

  const playingRef = useRef(false);
  const thinkTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const playCardAtRef = useRef<(idx: number) => void>(() => {});

  const safeIndex = Math.min(index, Math.max(0, deck.length - 1));
  const activeCard = deck[safeIndex] ?? null;
  const isLockedCard = !isPremium && safeIndex >= FREE_AUDIO_LIMIT;

  const stopAudio = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    setPhase("idle");
    if (thinkTimerRef.current) {
      window.clearInterval(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    };
  }, [stopAudio]);

  // Sleep timer
  useEffect(() => {
    if (sleepTimerRef.current) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    if (sleepMinutes > 0 && playing) {
      sleepTimerRef.current = window.setTimeout(() => {
        stopAudio();
        setSleepMinutes(0);
      }, sleepMinutes * 60 * 1000);
    }
  }, [sleepMinutes, playing, stopAudio]);

  const speakText = useCallback(
    (text: string, onDone: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "id-ID";
      utt.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith("id"));
      if (idVoice) utt.voice = idVoice;
      utt.onend = () => {
        if (playingRef.current) onDone();
      };
      utt.onerror = () => {
        if (playingRef.current) stopAudio();
      };
      window.speechSynthesis.speak(utt);
    },
    [rate, stopAudio]
  );

  const playCardAt = useCallback(
    (targetIdx: number) => {
      if (targetIdx >= deck.length) {
        stopAudio();
        return;
      }
      if (!isPremium && targetIdx >= FREE_AUDIO_LIMIT) {
        setIndex(targetIdx);
        stopAudio();
        return;
      }

      const card = deck[targetIdx];
      if (!card) {
        stopAudio();
        return;
      }

      setIndex(targetIdx);
      playingRef.current = true;
      setPlaying(true);
      setPhase("question");

      const qSpeech = `Kartu ${targetIdx + 1}, ${card.subtest}. ${card.frontTitle}. ${card.frontPrompt}`;
      speakText(qSpeech, () => {
        if (!playingRef.current) return;
        setPhase("think");
        setThinkSecLeft(pauseSec);
        let left = pauseSec;
        if (thinkTimerRef.current) window.clearInterval(thinkTimerRef.current);
        thinkTimerRef.current = window.setInterval(() => {
          left -= 1;
          setThinkSecLeft(Math.max(0, left));
          if (left <= 0) {
            if (thinkTimerRef.current) {
              window.clearInterval(thinkTimerRef.current);
              thinkTimerRef.current = null;
            }
            if (!playingRef.current) return;
            setPhase("answer");
            const aSpeech = `Jawabannya: ${card.formulaTitle}. ${card.backAnswer}`;
            speakText(aSpeech, () => {
              if (!playingRef.current) return;
              window.setTimeout(() => {
                if (playingRef.current) playCardAtRef.current(targetIdx + 1);
              }, 900);
            });
          }
        }, 1000);
      });
    },
    [deck, isPremium, pauseSec, speakText, stopAudio]
  );

  useEffect(() => {
    playCardAtRef.current = playCardAt;
  }, [playCardAt]);

  function handleTogglePlay() {
    if (playing) {
      stopAudio();
    } else {
      playCardAt(safeIndex);
    }
  }

  function handleStep(delta: number) {
    const nextIdx = Math.max(0, Math.min(deck.length - 1, safeIndex + delta));
    if (playing) {
      playCardAt(nextIdx);
    } else {
      setIndex(nextIdx);
      setPhase("idle");
    }
  }

  if (!activeCard) {
    return (
      <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121215] p-10 text-center text-xs text-[#8C8C9A]">
        Tidak ada kartu pada filter ini.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-3xl border border-[#00D2FF]/30 bg-gradient-to-b from-[#0E1728] via-[#121215] to-[#111115] p-6 text-center sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00D2FF]/15 px-3 py-1 font-bold text-[#7DE2FF]">
            <Headphones className="h-3.5 w-3.5" />
            Mode Audio Active Recall
          </span>
          <span className="font-mono text-[#9A9AA6]">
            Kartu {safeIndex + 1} / {deck.length}
            {!isPremium && ` (${FREE_AUDIO_LIMIT} Gratis)`}
          </span>
        </div>

        {!supported && (
          <div className="mt-4 rounded-xl bg-rose-500/15 px-4 py-2.5 text-xs text-rose-200">
            Browser perangkatmu belum mendukung Web Speech API. Coba buka lewat Chrome/Safari/Edge.
          </div>
        )}

        {isLockedCard ? (
          <div className="my-6 rounded-2xl border border-amber-400/35 bg-[#0B0B0E] p-6">
            <Lock className="mx-auto h-7 w-7 text-amber-300" />
            <h3 className="mt-3 text-base font-bold text-white">
              Kartu Audio #{safeIndex + 1}–#48 Khusus Akses Penuh
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
              Akun gratis dapat mencoba 5 kartu audio pertama (dan tetap bebas baca semua 48 kartu
              teks). Aktifkan Akses Penuh untuk mendengarkan seluruh 48 audio sambil rebahan atau
              di jalan!
            </p>
            <Link
              href="/pricing"
              className="btn-glow mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-extrabold text-[#06090F]"
            >
              <Crown className="h-3.5 w-3.5" />
              Buka 48 Audio Flashcard &amp; 33 Paket VIP
            </Link>
          </div>
        ) : (
          <div className="my-6 space-y-3">
            {/* Animated Phase Indicator */}
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B0B0E] text-2xl shadow-inner">
              {phase === "question" ? (
                <Volume2 className="h-7 w-7 animate-pulse text-[#00D2FF]" />
              ) : phase === "think" ? (
                <span className="font-mono text-2xl font-black text-amber-300">
                  {thinkSecLeft}
                </span>
              ) : phase === "answer" ? (
                <Volume2 className="h-7 w-7 animate-pulse text-emerald-400" />
              ) : (
                <Headphones className="h-7 w-7 text-[#9A9AA6]" />
              )}
            </div>

            <span className="inline-block rounded-full bg-white/[0.06] px-3 py-0.5 text-[11px] font-bold text-[#C8C8D4]">
              {phase === "question"
                ? "🎙️ Membacakan Soal..."
                : phase === "think"
                  ? `🧠 Tebak di kepalamu (${thinkSecLeft} dtk)...`
                  : phase === "answer"
                    ? "💡 Membacakan Jawaban Cepat..."
                    : `${activeCard.subtest} · ${activeCard.topic}`}
            </span>

            <h2 className="text-lg font-extrabold text-white sm:text-xl">
              {activeCard.frontTitle}
            </h2>
            <p className="mx-auto max-w-lg text-xs leading-relaxed text-[#B4B4C8] sm:text-sm">
              {activeCard.frontPrompt}
            </p>

            {(phase === "answer" || phase === "idle") && (
              <div className="mx-auto mt-4 max-w-lg rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4 text-left">
                <p className="text-[11px] font-extrabold text-emerald-300">
                  {activeCard.formulaTitle}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#E4E4EE]">
                  {activeCard.backAnswer}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => handleStep(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.1] bg-[#0B0B0E] text-white hover:border-[#00D2FF]/50 disabled:opacity-35"
            aria-label="Kartu sebelumnya"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={!supported || isLockedCard}
            onClick={handleTogglePlay}
            className="btn-glow flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] text-[#06090F] transition-transform hover:scale-105 disabled:opacity-40"
            aria-label={playing ? "Jeda audio" : "Putar audio"}
          >
            {playing ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
          </button>

          <button
            type="button"
            disabled={safeIndex >= deck.length - 1}
            onClick={() => handleStep(1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.1] bg-[#0B0B0E] text-white hover:border-[#00D2FF]/50 disabled:opacity-35"
            aria-label="Kartu berikutnya"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        {/* Speed, Think Pause & Sleep Timer Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-white/[0.07] pt-5 text-[11px]">
          <div className="flex items-center gap-1 rounded-xl bg-[#0B0B0E] p-1">
            <span className="px-2 text-[#8C8C9A]">Kecepatan:</span>
            {[0.85, 1.0, 1.15, 1.3].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={`rounded-lg px-2 py-1 font-mono font-bold ${
                  rate === r ? "bg-[#00D2FF] text-[#06090F]" : "text-[#9A9AA6] hover:text-white"
                }`}
              >
                {r}×
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-[#0B0B0E] p-1">
            <span className="px-2 text-[#8C8C9A]">Jeda Tebak:</span>
            {[3, 4, 6].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setPauseSec(sec)}
                className={`rounded-lg px-2 py-1 font-mono font-bold ${
                  pauseSec === sec
                    ? "bg-amber-400 text-[#120D04]"
                    : "text-[#9A9AA6] hover:text-white"
                }`}
              >
                {sec}d
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-[#0B0B0E] p-1">
            <Moon className="ml-1.5 h-3 w-3 text-purple-300" />
            {[0, 5, 10, 20].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSleepMinutes(m)}
                className={`rounded-lg px-2 py-1 font-mono font-bold ${
                  sleepMinutes === m
                    ? "bg-purple-500 text-white"
                    : "text-[#9A9AA6] hover:text-white"
                }`}
              >
                {m === 0 ? "Off" : `${m}m`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
