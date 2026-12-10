"use client";

import React, { useEffect, useRef, useState } from "react";
import { BellOff, Send, Trash2 } from "lucide-react";
import type { MediaAttachment } from "@/types/hush";

interface VoiceRecorderBarProps {
  onCancel: () => void;
  onSendVoice: (attachment: MediaAttachment, silent: boolean) => void;
}

function formatRecTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VoiceRecorderBar({
  onCancel,
  onSendVoice,
}: VoiceRecorderBarProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array(18).fill(0.35));
  const [micAvailable, setMicAvailable] = useState(true);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const waveformSamplesRef = useRef<number[]>([]);
  const sendingModeRef = useRef<{ send: boolean; silent: boolean } | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    elapsedRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  useEffect(() => {
    let active = true;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      setLevels((prev) => {
        const nextAmp = 0.25 + Math.random() * 0.65;
        waveformSamplesRef.current.push(Number(nextAmp.toFixed(2)));
        return [...prev.slice(1), nextAmp];
      });
    }, 1000);

    if (
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== "undefined"
    ) {
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          if (!active) {
            for (const t of stream.getTracks()) t.stop();
            return;
          }
          streamRef.current = stream;
          const recorder = new MediaRecorder(stream);
          recorderRef.current = recorder;
          chunksRef.current = [];

          recorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) chunksRef.current.push(ev.data);
          };

          recorder.onstop = () => {
            const pending = sendingModeRef.current;
            for (const t of stream.getTracks()) t.stop();
            if (!pending?.send) return;

            const blob = new Blob(chunksRef.current, {
              type: recorder.mimeType || "audio/webm",
            });
            const duration = Math.max(1, elapsedRef.current);
            const samples =
              waveformSamplesRef.current.length >= 6
                ? waveformSamplesRef.current.slice(-20)
                : Array.from({ length: 18 }, () =>
                    Number((0.3 + Math.random() * 0.6).toFixed(2))
                  );

            const reader = new FileReader();
            reader.onloadend = () => {
              const dataUrl =
                typeof reader.result === "string" ? reader.result : undefined;
              onSendVoice(
                {
                  id: `voice-${Date.now()}`,
                  name: `voice-note-${duration}s.webm`,
                  kind: "audio",
                  sizeLabel: `${Math.max(1, Math.round(blob.size / 1024))} KB`,
                  mimeType: blob.type || "audio/webm",
                  audioDataUrl: dataUrl,
                  durationSeconds: duration,
                  waveform: samples,
                },
                pending.silent
              );
            };
            reader.readAsDataURL(blob);
          };

          recorder.start();
        })
        .catch(() => {
          if (active) setMicAvailable(false);
        });
    } else {
      setMicAvailable(false);
    }

    return () => {
      active = false;
      window.clearInterval(timer);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        sendingModeRef.current = null;
        recorderRef.current.stop();
      }
      if (streamRef.current) {
        for (const t of streamRef.current.getTracks()) t.stop();
      }
    };
  }, [onSendVoice]);

  const finishRecording = (silent: boolean) => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      sendingModeRef.current = { send: true, silent };
      recorderRef.current.stop();
      return;
    }

    // Fallback when microphone hardware/permission is unavailable
    const duration = Math.max(2, elapsedSeconds);
    const samples =
      waveformSamplesRef.current.length >= 6
        ? waveformSamplesRef.current.slice(-20)
        : Array.from({ length: 18 }, () =>
            Number((0.3 + Math.random() * 0.6).toFixed(2))
          );

    onSendVoice(
      {
        id: `voice-${Date.now()}`,
        name: `voice-note-${duration}s.webm`,
        kind: "audio",
        sizeLabel: `${duration * 6} KB`,
        mimeType: "audio/webm",
        durationSeconds: duration,
        waveform: samples,
      },
      silent
    );
  };

  return (
    <div className="flex items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50/70 px-3 py-2">
      <button
        type="button"
        onClick={onCancel}
        aria-label="Discard voice message"
        title="Discard recording"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-rose-600 shadow-sm hover:bg-rose-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1">
        <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-red-500" />
        <span className="shrink-0 font-mono text-[13px] font-semibold text-slate-800">
          {formatRecTime(elapsedSeconds)}
        </span>

        <div className="flex h-6 flex-1 items-center gap-1 overflow-hidden">
          {levels.map((lvl, idx) => (
            <span
              key={idx}
              className="w-1 flex-1 rounded-full bg-blue-500/80 transition-all"
              style={{ height: `${Math.round(lvl * 100)}%` }}
            />
          ))}
        </div>

        {!micAvailable && (
          <span className="hidden text-[11px] font-medium text-blue-700 sm:inline">
            Simulated mic
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => finishRecording(true)}
        title="Send voice note silently"
        className="flex h-9 items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 text-[12px] font-semibold text-amber-800 hover:bg-amber-100"
      >
        <BellOff className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Silent</span>
      </button>

      <button
        type="button"
        onClick={() => finishRecording(false)}
        aria-label="Send voice message"
        title="Send voice message"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm hover:bg-blue-700"
      >
        <Send className="h-4 w-4" />
      </button>
    </div>
  );
}
