# Hush Privacy Model

Hush prioritizes intentional, low-noise messaging with explicit per-conversation controls:

1. **Per-Contact Privacy Overrides**: Each direct chat, group, or Hush Room lets you independently toggle:
   - `shareOnlinePresence`
   - `sendTypingIndicators`
   - `sendReadReceipts`
2. **Focus Modes**:
   - `active`: Normal delivery
   - `quiet_hours`: Silences alerts while preserving async digest visibility
   - `stealth`: Suppresses outgoing pings and presence updates
3. **Ephemeral Hush Rooms**: Self-destructing rooms count down (`1 hour`, `24 hours`, `7 days`) and wipe/archive messages upon expiry.
4. **Safety Fingerprints**: Every 1-on-1 conversation displays a verifiable 12-block hexadecimal safety key fingerprint and per-message cipher metadata (`X25519-ChaCha20-Poly1305`).
