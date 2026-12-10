"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { AuthScreen } from "@/components/AuthScreen";
import { ChatBackgroundModal } from "@/components/ChatBackgroundModal";
import { ChatWindow } from "@/components/ChatWindow";
import { ContextVaultDrawer } from "@/components/ContextVaultDrawer";
import { CreateRoomModal } from "@/components/CreateRoomModal";
import { HushDigestModal } from "@/components/HushDigestModal";
import { MessageComposer } from "@/components/MessageComposer";
import { NewChatModal } from "@/components/NewChatModal";
import { ProfileModal } from "@/components/ProfileModal";
import { Sidebar } from "@/components/Sidebar";
import { useHush } from "@/context/HushContext";

export function HushApp() {
  const { sessionUser, authReady, selectedConversation, selectedMessages } =
    useHush();
  const [vaultOpen, setVaultOpen] = useState(false);
  const [digestOpen, setDigestOpen] = useState(false);
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [wallpaperOpen, setWallpaperOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"sidebar" | "chat">("chat");
  const [jumpToMessageId, setJumpToMessageId] = useState<string | null>(null);
  const [safetyOpenSignal, setSafetyOpenSignal] = useState(0);

  if (!authReady) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#F0F5FF] text-slate-600">
        <img
          src="/hush-icon.png"
          alt="Hush Logo"
          className="mb-3 h-14 w-14 rounded-2xl object-cover shadow-md"
        />
        <p className="text-sm font-medium">Loading your Hush workspace…</p>
      </div>
    );
  }

  if (!sessionUser) {
    return <AuthScreen />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F0F5FF] text-slate-900 antialiased selection:bg-blue-200 selection:text-slate-900">
      {/* Left Conversation List */}
      <div
        className={`h-full w-full shrink-0 lg:block lg:w-[325px] ${
          mobilePane === "sidebar" ? "block" : "hidden"
        }`}
      >
        <Sidebar
          onOpenCreateRoom={() => setCreateRoomOpen(true)}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenNewChat={() => setNewChatOpen(true)}
          onMobileSelectChat={() => setMobilePane("chat")}
        />
      </div>

      {/* Center Active Chat + Composer */}
      <main
        className={`min-w-0 flex-1 flex-col ${
          mobilePane === "chat" ? "flex" : "hidden lg:flex"
        }`}
      >
        <ChatWindow
          vaultOpen={vaultOpen}
          onToggleVault={() => setVaultOpen((v) => !v)}
          onOpenDigest={() => setDigestOpen(true)}
          onOpenWallpaper={() => setWallpaperOpen(true)}
          onMobileBack={() => setMobilePane("sidebar")}
          jumpToMessageId={jumpToMessageId}
          onClearJump={() => setJumpToMessageId(null)}
          safetyOpenSignal={safetyOpenSignal}
        />

        {selectedConversation && (
          <MessageComposer conversation={selectedConversation} />
        )}
      </main>

      {/* Right Chat Info, Wallpaper & Privacy Drawer */}
      <AnimatePresence>
        {vaultOpen && selectedConversation && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setVaultOpen(false)}
              className="fixed inset-0 z-30 bg-slate-900/25 backdrop-blur-sm xl:hidden"
            />

            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 328, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="fixed inset-y-0 right-0 z-40 h-full w-[328px] max-w-[90vw] shrink-0 overflow-hidden xl:static xl:z-auto"
            >
              <ContextVaultDrawer
                conversation={selectedConversation}
                onClose={() => setVaultOpen(false)}
                onOpenSafetyModal={() => setSafetyOpenSignal((n) => n + 1)}
                onOpenWallpaper={() => setWallpaperOpen(true)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modals */}
      {selectedConversation && (
        <>
          <HushDigestModal
            open={digestOpen}
            conversation={selectedConversation}
            messages={selectedMessages}
            onClose={() => setDigestOpen(false)}
          />
          <ChatBackgroundModal
            open={wallpaperOpen}
            conversation={selectedConversation}
            onClose={() => setWallpaperOpen(false)}
          />
        </>
      )}

      <CreateRoomModal
        open={createRoomOpen}
        onClose={() => setCreateRoomOpen(false)}
      />

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />

      <NewChatModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onStartedChat={() => setMobilePane("chat")}
      />
    </div>
  );
}
