"use client";

import { useEffect, useRef, useState } from "react";
import { CloudRain, Headphones, Timer, Volume2, VolumeX } from "lucide-react";

type SoundPreset = "off" | "rain" | "brown";

/**
 * Ambient Focus Audio + Pomodoro 25 Menit (100% Web Audio API — 0 KB bandwidth!)
 * Membantu peserta yang belajar malam agar lebih rileks & cepat fokus.
 */
export function FocusAudioToggle({ compact = false }: { compact?: boolean }) {
  const [preset, setPreset] = useState<SoundPreset>("off");
  const [pomodoroSec, setPomodoroSec] = useState<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  function stopAudio() {
    try {
      sourceRef.current?.stop();
    } catch {
      // ignore
    }
    sourceRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      void audioCtxRef.current.close();
    }
    audioCtxRef.current = null;
    gainRef.current = null;
  }

  function startAudio(mode: "rain" | "brown") {
    stopAudio();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate smooth filtered noise buffer
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (mode === "brown") {
        // Warm deep brown noise (like soft library/airplane hum)
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.6;
      } else {
        // Soft pink/rain noise
        data[i] = (lastOut + 0.07 * white) / 1.07;
        lastOut = data[i];
        data[i] *= 1.8;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = mode === "rain" ? 1100 : 420;

    const gain = ctx.createGain();
    gain.gain.value = 0.08;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    audioCtxRef.current = ctx;
    sourceRef.current = src;
    gainRef.current = gain;
  }

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const isPomodoroRunning = pomodoroSec !== null;

  useEffect(() => {
    if (!isPomodoroRunning) return;
    const id = window.setInterval(() => {
      setPomodoroSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPomodoroRunning]);

  function cyclePreset() {
    if (preset === "off") {
      setPreset("rain");
      startAudio("rain");
    } else if (preset === "rain") {
      setPreset("brown");
      startAudio("brown");
    } else {
      setPreset("off");
      stopAudio();
    }
  }

  function togglePomodoro() {
    if (pomodoroSec !== null) {
      setPomodoroSec(null);
    } else {
      setPomodoroSec(25 * 60);
    }
  }

  const pomLabel =
    pomodoroSec !== null
      ? `${String(Math.floor(pomodoroSec / 60)).padStart(2, "0")}:${String(
          pomodoroSec % 60
        ).padStart(2, "0")}`
      : "Fokus 25m";

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={cyclePreset}
        title="Mode Fokus Audio (Hujan Lembut / Ambient Fokus / Mati)"
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          preset !== "off"
            ? "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
            : "border-white/[0.1] bg-white/[0.04] text-[#B8B8C8] hover:text-white"
        }`}
      >
        {preset === "off" ? (
          <VolumeX className="h-3.5 w-3.5" />
        ) : preset === "rain" ? (
          <CloudRain className="h-3.5 w-3.5" />
        ) : (
          <Headphones className="h-3.5 w-3.5" />
        )}
        {!compact && (
          <span className="hidden sm:inline">
            {preset === "off"
              ? "Audio Fokus"
              : preset === "rain"
                ? "Hujan Lembut"
                : "Ambient Fokus"}
          </span>
        )}
        {preset !== "off" && <Volume2 className="h-3 w-3 opacity-75" />}
      </button>

      {!compact && (
        <button
          type="button"
          onClick={togglePomodoro}
          title="Timer Pomodoro 25 menit"
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition-colors ${
            pomodoroSec !== null
              ? pomodoroSec === 0
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-purple-400/45 bg-purple-500/15 text-purple-200"
              : "border-white/[0.1] bg-white/[0.04] text-[#B8B8C8] hover:text-white"
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{pomLabel}</span>
        </button>
      )}
    </div>
  );
}
