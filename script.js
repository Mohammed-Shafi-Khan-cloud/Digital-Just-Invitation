/* ==========================================================================
   PROFESSIONALS SUMMIT 2026 — INTERACTIVE ENVELOPE, PERSONALIZATION & CALENDAR
   ========================================================================== */

(function () {
  "use strict";

  const body = document.body;
  const envelopeScene = document.getElementById("envelopeScene");
  const envelopeFlap = document.getElementById("envelopeFlap");
  const waxSealBtn = document.getElementById("waxSealBtn");
  const invitationShowcase = document.getElementById("invitationShowcase");
  const replayEnvelopeBtn = document.getElementById("replayEnvelopeBtn");
  const downloadIcsBtn = document.getElementById("downloadIcsBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const soundLabel = document.getElementById("soundLabel");
  const guestSalutationEl = document.getElementById("guestSalutation");

  let isAnimating = false;
  let soundEnabled = false;
  let audioCtx = null;

  /* ------------------------------------------------------------------------
     1. Dynamic Guest Personalization (?guest=Name or ?to=Name)
     ------------------------------------------------------------------------ */
  function applyGuestPersonalization() {
    const params = new URLSearchParams(window.location.search);
    const rawGuest = params.get("guest") || params.get("to");

    if (rawGuest && rawGuest.trim().length > 0) {
      const cleanedName = rawGuest
        .trim()
        .replace(/[<>]/g, "")
        .slice(0, 80);
      guestSalutationEl.textContent = `Dear ${cleanedName},`;
    } else {
      guestSalutationEl.textContent = "Dear Honored Guest,";
    }
  }

  /* ------------------------------------------------------------------------
     2. Graceful Vector Fallback for assets/msk-logo.png
     (Ensures zero broken images if previewed before uploading the PNG file)
     ------------------------------------------------------------------------ */
  function buildMskFallbackSvgUri() {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="260" height="260">
        <defs>
          <radialGradient id="mskBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#2E1506"/>
            <stop offset="65%" stop-color="#140903"/>
            <stop offset="100%" stop-color="#050505"/>
          </radialGradient>
          <linearGradient id="mskGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFF2B2"/>
            <stop offset="45%" stop-color="#D9A83E"/>
            <stop offset="100%" stop-color="#8C6214"/>
          </linearGradient>
        </defs>
        <circle cx="130" cy="130" r="125" fill="url(#mskBg)" stroke="url(#mskGold)" stroke-width="6"/>
        <circle cx="130" cy="130" r="116" fill="none" stroke="url(#mskGold)" stroke-width="1" stroke-opacity="0.6"/>
        <polygon points="130,34 152,94 216,94 164,131 184,192 130,154 76,192 96,131 44,94 108,94" fill="none" stroke="url(#mskGold)" stroke-width="5" stroke-linejoin="round"/>
        <rect x="64" y="102" width="132" height="46" rx="6" fill="#0B0603" fill-opacity="0.9"/>
        <text x="130" y="136" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="34" letter-spacing="3" fill="url(#mskGold)">MSK</text>
        <text x="130" y="196" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="11.5" letter-spacing="1" fill="#F2CE72">MOHAMMED SHAFI KHAN ®</text>
      </svg>
    `.trim();
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function attachBrandImageFallbacks() {
    const brandImages = document.querySelectorAll("img.msk-brand-img");
    brandImages.forEach((img) => {
      img.addEventListener("error", function handleErr() {
        if (img.dataset.fallbackApplied === "true") return;
        img.dataset.fallbackApplied = "true";
        img.src = buildMskFallbackSvgUri();
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Optional Web Audio API Soft Paper-Glide Chime (Muted by Default)
     ------------------------------------------------------------------------ */
  function playPaperGlideChime() {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;

      // Soft warm harmonic chime (D4 + A4 + F#5)
      const frequencies = [293.66, 440.0, 587.33];
      frequencies.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.032 / (idx + 1), now + idx * 0.08 + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.35);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.4);
      });
    } catch (_err) {
      // Fail silently if browser restricts audio
    }
  }

  soundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    soundLabel.textContent = soundEnabled ? "Sound On" : "Sound Off";
    soundToggleBtn.title = soundEnabled
      ? "Sound Enabled — Click to mute"
      : "Sound Muted — Click to enable subtle paper chime";
    if (soundEnabled) {
      playPaperGlideChime();
    }
  });

  /* ------------------------------------------------------------------------
     4. Smooth, Unobstructed 2.4s 3D Envelope Opening Choreography
     ------------------------------------------------------------------------ */
  function openInvitationEnvelope() {
    if (isAnimating || !body.classList.contains("state-sealed")) return;
    isAnimating = true;

    playPaperGlideChime();

    // 0.0s: Release gold wax seal cleanly & start 3D flap hinge
    envelopeScene.classList.add("is-opening");

    // 0.62s: Flap crosses 90deg — tuck flap z-index behind rising cotton card
    window.setTimeout(() => {
      envelopeFlap.classList.add("is-tucked");
    }, 620);

    // 1.35s: Reveal full ivory cotton-paper invitation card & dissolve envelope scene
    window.setTimeout(() => {
      body.classList.remove("state-sealed");
      invitationShowcase.setAttribute("aria-hidden", "false");
      invitationShowcase.classList.add("is-visible");
      envelopeScene.classList.add("is-hidden");
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 1350);

    // 2.4s: Choreography complete
    window.setTimeout(() => {
      isAnimating = false;
    }, 2400);
  }

  function replayInvitationEnvelope() {
    if (isAnimating) return;
    isAnimating = true;

    // Hide full invitation card and restore sealed envelope state cleanly
    invitationShowcase.classList.remove("is-visible");
    invitationShowcase.setAttribute("aria-hidden", "true");

    window.setTimeout(() => {
      envelopeFlap.classList.remove("is-tucked");
      envelopeScene.classList.remove("is-opening", "is-hidden");
      body.classList.add("state-sealed");
      window.scrollTo({ top: 0, behavior: "instant" });
      isAnimating = false;
    }, 450);
  }

  waxSealBtn.addEventListener("click", openInvitationEnvelope);
  replayEnvelopeBtn.addEventListener("click", replayInvitationEnvelope);

  /* ------------------------------------------------------------------------
     5. One-Click Calendar (.ics) Download (Pure Invitation — No Registration)
     ------------------------------------------------------------------------ */
  function downloadSummitCalendarFile() {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Professional Solidarity Forum//Professionals Summit 2026//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:professionals-summit-2026@professionalsummit.org",
      "DTSTAMP:20260101T000000Z",
      "DTSTART:20261213T033000Z",
      "DTEND:20261213T120000Z",
      "SUMMARY:Professionals Summit 2026 — Thriving In The Changing World",
      "DESCRIPTION:Shaping Leaders, Driving Success! 5th Flagship Edition hosted by Professional Solidarity Forum (PSF) at FTCCI, Redhills, Hyderabad. Attire: Business Formal.",
      "LOCATION:FTCCI, Redhills, Hyderabad, Telangana, India",
      "URL:https://www.professionalsummit.org",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = blobUrl;
    anchor.download = "Professionals-Summit-2026-Invitation.ics";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(blobUrl);
  }

  downloadIcsBtn.addEventListener("click", downloadSummitCalendarFile);

  /* ------------------------------------------------------------------------
     6. Initialize
     ------------------------------------------------------------------------ */
  applyGuestPersonalization();
  attachBrandImageFallbacks();
})();
