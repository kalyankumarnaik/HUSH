"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Image as ImageIcon, RotateCcw, Upload, X } from "lucide-react";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import {
  BACKGROUND_PRESETS,
  resolveChatBackgroundStyle,
} from "@/lib/chatBackgrounds";
import { processDeviceImageFile } from "@/lib/imageUtils";
import type { ChatBackground, Conversation } from "@/types/hush";

interface ChatBackgroundModalProps {
  open: boolean;
  conversation: Conversation;
  onClose: () => void;
}

export function ChatBackgroundModal({
  open,
  conversation,
  onClose,
}: ChatBackgroundModalProps) {
  const { state, setConversationBackground, setDefaultChatBackground } = useHush();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEscapeKey(open, onClose);

  const initialBg: ChatBackground =
    conversation.background ??
    state.defaultChatBackground ?? {
      kind: "default",
      value: "classic-blue",
      blur: 0,
      overlayOpacity: 0.15,
    };

  const [draft, setDraft] = useState<ChatBackground>(initialBg);
  const [error, setError] = useState<string | null>(null);
  const [loadingImg, setLoadingImg] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(
        conversation.background ??
          state.defaultChatBackground ?? {
            kind: "default",
            value: "classic-blue",
            blur: 0,
            overlayOpacity: 0.15,
          }
      );
      setError(null);
    }
  }, [open, conversation.background, state.defaultChatBackground]);

  const handleUploadFromDevice = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingImg(true);
    setError(null);
    try {
      const dataUrl = await processDeviceImageFile(file, 1600, 0.82);
      setDraft({
        kind: "image",
        value: dataUrl,
        blur: draft.blur ?? 0,
        overlayOpacity: draft.overlayOpacity ?? 0.18,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    } finally {
      setLoadingImg(false);
    }
  };

  const applyThisChat = () => {
    setConversationBackground(conversation.id, draft);
    onClose();
  };

  const applyAllChats = () => {
    setDefaultChatBackground(draft);
    setConversationBackground(conversation.id, draft);
    onClose();
  };

  const resetDefault = () => {
    const def: ChatBackground = {
      kind: "default",
      value: "classic-blue",
      blur: 0,
      overlayOpacity: 0.15,
    };
    setDraft(def);
    setConversationBackground(conversation.id, def);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <ImageIcon className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[15.5px] font-semibold text-slate-900">
                    Chat Background
                  </h2>
                  <p className="text-[12px] text-slate-500">
                    Choose a Blue & White theme or upload an image from your device
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">
                  {error}
                </div>
              )}

              {/* Live Wallpaper Preview */}
              <div className="relative h-40 overflow-hidden rounded-2xl border border-blue-100 shadow-inner">
                <div
                  className="absolute inset-0 transition-all"
                  style={{
                    ...resolveChatBackgroundStyle(draft),
                    filter: draft.blur ? `blur(${draft.blur}px)` : undefined,
                    transform: draft.blur ? "scale(1.06)" : undefined,
                  }}
                />
                {draft.kind === "image" && (
                  <div
                    className="absolute inset-0 bg-white"
                    style={{ opacity: draft.overlayOpacity ?? 0.18 }}
                  />
                )}
                <div className="relative z-10 flex h-full flex-col justify-center gap-2 p-4">
                  <div className="w-fit max-w-[75%] rounded-2xl rounded-tl-sm bg-white px-3 py-1.5 text-[12.5px] text-slate-800 shadow-sm ring-1 ring-black/5">
                    How does this wallpaper look?
                  </div>
                  <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-tr-sm bg-[#DBEAFE] px-3 py-1.5 text-[12.5px] text-slate-900 shadow-sm ring-1 ring-blue-500/15">
                    Super clean and easy to read!
                  </div>
                </div>
              </div>

              {/* Upload from Device */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadFromDevice}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={loadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50/70 py-3 text-[13px] font-semibold text-blue-700 transition-colors hover:bg-blue-100/70"
                >
                  <Upload className="h-4 w-4" />
                  <span>
                    {loadingImg
                      ? "Processing image..."
                      : "Choose Image from Device (JPG, PNG, WebP)"}
                  </span>
                </button>
              </div>

              {/* Adjustments when using custom photo */}
              {draft.kind === "image" && (
                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex justify-between text-[11.5px] font-medium text-slate-700">
                      <span>Soft White Tint</span>
                      <span>{Math.round((draft.overlayOpacity ?? 0.18) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.7"
                      step="0.05"
                      value={draft.overlayOpacity ?? 0.18}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          overlayOpacity: Number.parseFloat(e.target.value),
                        }))
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11.5px] font-medium text-slate-700">
                      <span>Background Blur</span>
                      <span>{draft.blur ?? 0}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="12"
                      step="1"
                      value={draft.blur ?? 0}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          blur: Number.parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>
                </div>
              )}

              {/* Curated Blue & White Presets */}
              <div>
                <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-wide text-slate-500">
                  Blue & White Presets
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {BACKGROUND_PRESETS.map((preset) => {
                    const selected =
                      (draft.kind === "preset" || draft.kind === "default") &&
                      draft.value === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setDraft({
                            kind: preset.id === "classic-blue" ? "default" : "preset",
                            value: preset.id,
                            blur: 0,
                            overlayOpacity: 0.15,
                          })
                        }
                        className="group flex flex-col items-center gap-1"
                      >
                        <div
                          className={`relative h-14 w-full rounded-xl border transition-all ${
                            selected
                              ? "border-blue-600 ring-2 ring-blue-500/30"
                              : "border-slate-200 group-hover:border-blue-300"
                          }`}
                          style={preset.style}
                        >
                          {selected && (
                            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <span className="truncate text-[10.5px] font-medium text-slate-600">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={resetDefault}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={applyAllChats}
                  className="rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-[12px] font-semibold text-blue-700 hover:bg-blue-50"
                >
                  Set for All Chats
                </button>
                <button
                  type="button"
                  onClick={applyThisChat}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-blue-700"
                >
                  Apply to This Chat
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
