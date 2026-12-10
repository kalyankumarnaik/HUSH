"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquarePlus, Search, X } from "lucide-react";
import { useHush } from "@/context/HushContext";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import type { AuthUser } from "@/types/hush";

interface NewChatModalProps {
  open: boolean;
  onClose: () => void;
  onStartedChat?: () => void;
}

export function NewChatModal({ open, onClose, onStartedChat }: NewChatModalProps) {
  const { state, startDirectChat } = useHush();
  const [query, setQuery] = useState("");
  const [registeredResults, setRegisteredResults] = useState<AuthUser[]>([]);

  useEscapeKey(open, onClose);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const timer = window.setTimeout(() => {
      void fetch(`/api/users/search?q=${encodeURIComponent(query)}`)
        .then((r) => (r.ok ? r.json() : { users: [] }))
        .then((data: { users?: AuthUser[] }) => {
          if (active && Array.isArray(data.users)) {
            setRegisteredResults(data.users);
          }
        })
        .catch(() => {
          // Ignore network fallback
        });
    }, 150);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const localContacts = Object.values(state.participants).filter((p) => {
    if (p.id === state.currentUserId) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      p.name.toLowerCase().includes(q) || p.handle.toLowerCase().includes(q)
    );
  });

  // Merge registered server accounts with local contacts without duplicates
  const merged = [
    ...registeredResults.map((u) => ({
      id: u.id,
      name: u.name,
      handle: u.handle,
      avatarInitials: u.avatarInitials,
      avatarColor: u.avatarColor,
      statusMessage: u.statusMessage || u.email,
      publicKeyFingerprint: u.publicKeyFingerprint,
      isRegisteredAccount: true,
    })),
    ...localContacts
      .filter((c) => !registeredResults.some((r) => r.id === c.id))
      .map((c) => ({
        id: c.id,
        name: c.name,
        handle: c.handle,
        avatarInitials: c.avatarInitials,
        avatarColor: c.avatarColor,
        statusMessage: c.statusMessage || c.role || c.handle,
        publicKeyFingerprint: c.publicKeyFingerprint,
        isRegisteredAccount: false,
      })),
  ];

  const handleSelect = (contact: (typeof merged)[number]) => {
    startDirectChat(contact);
    onStartedChat?.();
    onClose();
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
            className="relative z-10 flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <MessageSquarePlus className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    New Chat
                  </h2>
                  <p className="text-[11.5px] text-slate-500">
                    Message any registered Hush user or contact
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-100 px-4 py-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, @handle, or email..."
                  className="h-9 w-full rounded-xl bg-slate-100 pl-9 pr-3 text-[13px] text-slate-800 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
              {merged.length === 0 ? (
                <div className="p-6 text-center text-[13px] text-slate-500">
                  No contacts found. Create another account to test messaging between
                  registered users!
                </div>
              ) : (
                merged.map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => handleSelect(person)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
                      style={{ backgroundColor: person.avatarColor }}
                    >
                      {person.avatarInitials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[13.5px] font-semibold text-slate-900">
                          {person.name}
                        </p>
                        <span className="text-[11.5px] text-slate-400">
                          {person.handle}
                        </span>
                      </div>
                      <p className="truncate text-[12px] text-slate-500">
                        {person.statusMessage}
                      </p>
                    </div>
                    {person.isRegisteredAccount && (
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10.5px] font-medium text-blue-700">
                        Account
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
