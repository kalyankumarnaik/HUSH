import test from "node:test";
import assert from "node:assert/strict";
import { buildHushDigest, extractVaultData } from "../src/lib/digest.ts";

const participants = {
  "user-1": {
    id: "user-1",
    name: "Elena Rostova",
    handle: "@elena",
    avatarInitials: "ER",
    avatarColor: "#2563EB",
    online: true,
    publicKeyFingerprint: "9F04 12C8 A7D3 44E9",
  },
};

const conversation = {
  id: "group-1",
  kind: "group" as const,
  title: "Sprint Crew",
  participantIds: ["user-1"],
  privacy: {
    shareOnlinePresence: true,
    sendTypingIndicators: true,
    sendReadReceipts: true,
  },
  safetyFingerprint: "AAAA BBBB",
  safetyVerified: true,
};

test("extractVaultData indexes decisions, actions, and deduplicated links", () => {
  const messages = [
    {
      id: "m1",
      conversationId: "group-1",
      senderId: "user-1",
      content: "Decision: Ship Blue & White UI on Friday. https://hush.app/release",
      createdAt: "2026-12-10T09:00:00Z",
      status: "delivered" as const,
      unread: true,
      threadReplies: [],
      encryptionMeta: {
        algorithm: "X25519-ChaCha20-Poly1305" as const,
        keyId: "k1",
        hash: "h1",
        verified: true,
      },
    },
    {
      id: "m2",
      conversationId: "group-1",
      senderId: "user-1",
      content: "Action: Verify mobile layout before 5 PM. https://hush.app/release",
      createdAt: "2026-12-10T09:05:00Z",
      status: "delivered" as const,
      unread: true,
      threadReplies: [],
      encryptionMeta: {
        algorithm: "X25519-ChaCha20-Poly1305" as const,
        keyId: "k1",
        hash: "h2",
        verified: true,
      },
    },
  ];

  const extracted = extractVaultData(messages, participants);
  assert.equal(extracted.decisions.length, 1);
  assert.match(extracted.decisions[0].text, /Ship Blue & White UI/);
  assert.equal(extracted.tasks.length, 1);
  assert.match(extracted.tasks[0].text, /Verify mobile layout/);
  assert.equal(extracted.links.length, 1);
  assert.equal(extracted.links[0].domain, "hush.app");
});

test("buildHushDigest summarizes unread count accurately", () => {
  const messages = [
    {
      id: "m1",
      conversationId: "group-1",
      senderId: "user-1",
      content: "Decision: Lock API schema.",
      createdAt: "2026-12-10T09:00:00Z",
      status: "read" as const,
      unread: false,
      threadReplies: [],
      encryptionMeta: {
        algorithm: "X25519-ChaCha20-Poly1305" as const,
        keyId: "k1",
        hash: "h1",
        verified: true,
      },
    },
    {
      id: "m2",
      conversationId: "group-1",
      senderId: "user-1",
      content: "Action: Run final regression test.",
      createdAt: "2026-12-10T09:10:00Z",
      status: "delivered" as const,
      unread: true,
      threadReplies: [],
      encryptionMeta: {
        algorithm: "X25519-ChaCha20-Poly1305" as const,
        keyId: "k1",
        hash: "h2",
        verified: true,
      },
    },
  ];

  const digest = buildHushDigest(conversation, messages, participants);
  assert.equal(digest.unreadCount, 1);
  assert.equal(digest.decisions.length, 0);
  assert.equal(digest.actionItems.length, 1);
});

test("extractVaultData extracts markdown checkboxes, trims trailing URL punctuation, and summarizes polls", () => {
  const messages = [
    {
      id: "m3",
      conversationId: "group-1",
      senderId: "user-1",
      content: "- [ ] draft release notes\n- [x] notify QA team\nCheck https://hush.app/docs/release-guide.",
      createdAt: "2026-12-10T10:00:00Z",
      status: "delivered" as const,
      unread: true,
      threadReplies: [],
      encryptionMeta: {
        algorithm: "X25519-ChaCha20-Poly1305" as const,
        keyId: "k1",
        hash: "h3",
        verified: true,
      },
      microApp: {
        id: "poll-1",
        kind: "poll" as const,
        question: "Deploy window?",
        allowMultiple: false,
        options: [
          { id: "opt-1", label: "Friday 10 AM", voterIds: ["user-1", "user-2"] },
          { id: "opt-2", label: "Monday 9 AM", voterIds: [] },
        ],
      },
    },
  ];

  const extracted = extractVaultData(messages, participants);
  assert.equal(extracted.tasks.length, 2);
  assert.equal(extracted.tasks[0].text, "Draft release notes");
  assert.equal(extracted.tasks[0].completed, false);
  assert.equal(extracted.tasks[1].completed, true);
  assert.equal(extracted.links.length, 1);
  assert.equal(extracted.links[0].url, "https://hush.app/docs/release-guide");
  assert.equal(extracted.decisions.length, 1);
  assert.match(extracted.decisions[0].text, /Friday 10 AM/);
});
