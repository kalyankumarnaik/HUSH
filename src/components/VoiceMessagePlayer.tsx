"use client";

import React, { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play } from "lucide-react";
import type { MediaAttachment } from "@/types/hush";

interface VoiceMessagePlayerProps {
  attachment: MediaAttachment;
  isMine?: boolean;
}

const DEFAULT_BARS = [
  0.35, 0.65, 0.45, 0.85, 0.6, 0.9, 0.5, 0.72, 0.4, 0.8, 0.95, 0.55, 0.68, 0.45,
  0.78, 0.52, 0.86, 0.42, 0.64, 0.35,
];

function formatAudioTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VoiceMessagePlayer({
  attachment,
  isMine = false,
}: VoiceMessagePlayerProps) {
  const totalSeconds = Math.max(1, attachment.durationSeconds ?? 12);
  const bars =
    attachment.waveform && attachment.waveform.length > 0
      ? attachment.waveform
      : DEFAULT_BARS;

  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!attachment.audioDataUrl) return;
    const audio = new Audio(attachment.audioDataUrl);
    audioRef.current = audio;

    audio.ontimeupdate = () => {
      setElapsed(audio.currentTime);
    };
    audio.onended = () => {
      setPlaying(false);
      setElapsed(0);
    };

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [attachment.audioDataUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Fallback simulated playback when attachment has no real audioDataUrl (e.g. seeded demo)
  useEffect(() => {
    if (!playing || attachment.audioDataUrl) return;
    timerRef.current = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= totalSeconds) {
          setPlaying(false);
          return 0;
        }
        return next;
      });
    }, 250);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [playing, attachment.audioDataUrl, speed, totalSeconds]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.playbackRate = speed;
        void audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
      return;
    }
    setPlaying((p) => !p);
  };

  const cycleSpeed = () => {
    setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 2 : 1));
  };

  const scrubToRatio = (ratio: number) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    const target = clamped * totalSeconds;
    setElapsed(target);
    if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
      audioRef.current.currentTime = clamped * audioRef.current.duration;
    }
  };

  const progress = Math.min(1, elapsed / totalSeconds);

  return (
    <div
      className={`mt-1.5 flex min-w-[230px] max-w-[310px] items-center gap-2.5 rounded-2xl border px-3 py-2 ${
        isMine
          ? "border-blue-300/60 bg-white/75"
          : "border-blue-100 bg-blue-50/60"
      }`}
    >
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause voice message" : "Play voice message"}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition-colors hover:bg-blue-700"
      >
        {playing ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="ml-0.5 h-4 w-4" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <div
          className="flex h-7 cursor-pointer items-center gap-[3px]"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            scrubToRatio((e.clientX - rect.left) / rect.width);
          }}
        >
          {bars.map((amp, idx) => {
            const barRatio = idx / bars.length;
            const active = barRatio <= progress;
            return (
              <span
                key={idx}
                className={`w-1 flex-1 rounded-full transition-colors ${
                  active ? "bg-blue-600" : "bg-blue-200"
                }`}
                style={{ height: `${Math.max(22, Math.round(amp * 100))}%` }}
              />
            );
          })}
        </div>

        <div className="mt-1 flex items-center justify-between text-[10.5px] text-slate-500">
          <span className="inline-flex items-center gap-1 font-mono">
            <Mic className="h-2.5 w-2.5 text-blue-600" />
            {playing || elapsed > 0
              ? formatAudioTime(elapsed)
              : formatAudioTime(totalSeconds)}
          </span>
          <span>{attachment.audioDataUrl ? "Voice note" : "Demo voice"}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={cycleSpeed}
        title="Playback speed"
        className="shrink-0 rounded-full border border-blue-200 bg-white px-2 py-0.5 font-mono text-[10.5px] font-semibold text-blue-700 hover:bg-blue-50"
      >
        {speed}x
      </button>
    </div>
  );
}
