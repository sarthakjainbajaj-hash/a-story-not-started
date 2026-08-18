/* ==========================================================================
   CINEMATIC SURPRISE PROPOSAL SYSTEM — INTERACTION LOGIC
   Theme: Dark Romantic Glassmorphism ("A Story That Hasn't Started Yet")
   ========================================================================== */

// Easily configurable variables for personalization
const CONFIG = {
  girlfriendName: "vanshikaa my kuchupuchu",
  proposalText: "Will you give us a chance to write our first chapter together?",
  audioUrl: "assets/finding_her.mp3", // Play the custom MP3 song
  localStoragePhotoKey: "proposal_first_photo"
};

// State management
let currentSlide = 1;
const totalSlides = 5;
let noClickCount = 0;
let isMusicPlaying = false;
let audioContext = null;
let synthInterval = null;
let currentSynthNodes = []; // Track active oscillators to stop them
let audioPlayingElement = null; // Track HTML5 Audio element if used
let activeTimers = []; // Track scheduled text reveal timeouts to prevent overlapping

// Text messages for NO button clicks
const noFeedbacks = [
  "Are you sure? 🥺",
  "Think about it…",
  "One last chance…",
  "Okay… now you have only one choice ❤️"
];

/* ==========================================================================
   Initialization on Load
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  setupConfig();
  initCanvasBackground();
  initNarrativeSlides();
  initAudioController();
  initProposalInteraction();
  initPolaroidPhotoSlot();
});

// Bind CONFIG to HTML elements where applicable
function setupConfig() {
  const nameField = document.getElementById("girlfriends-name-field");
  if (nameField) {
    nameField.textContent = `So, ${CONFIG.girlfriendName}…`;
  }
  
  const proposalTitle = document.querySelector(".proposal-title");
  if (proposalTitle) {
    proposalTitle.textContent = CONFIG.proposalText;
  }
}

/* ==========================================================================
   Canvas Particles & Floating Hearts System
   ========================================================================== */
function initCanvasBackground() {
  const canvas = document.getElementById("bg-canvas");
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = (canvas.width = window.innerWidth);
    height = (canvas.height = window.innerHeight);
    initStars();
  });

  // Background stars data
  let stars = [];
  const maxStars = 80;

  function initStars() {
    stars = [];
    for (let i = 0; i < maxStars; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        opacity: Math.random(),
        driftX: Math.random() * 0.05 - 0.025,
        driftY: Math.random() * 0.05 - 0.025
      });
    }
  }

  // Floating hearts data
  const hearts = [];
  const maxHearts = 15;

  function createHeart() {
    return {
      x: Math.random() * width,
      y: height + Math.random() * 100 + 20,
      size: Math.random() * 10 + 6,
      speedY: Math.random() * 0.8 + 0.3,
      swingRange: Math.random() * 20 + 10,
      swingSpeed: Math.random() * 0.01 + 0.005,
      swingPhase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.4 + 0.1,
      fadeRate: Math.random() * 0.001 + 0.001
    };
  }

  // Draw a path of a heart shape on canvas
  function drawHeartPath(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y + size / 4);
    ctx.quadraticCurveTo(x, y, x - size / 2, y);
    ctx.quadraticCurveTo(x - size, y, x - size, y + size / 2);
    ctx.quadraticCurveTo(x - size, y + size * 0.9, x, y + size * 1.4);
    ctx.quadraticCurveTo(x + size, y + size * 0.9, x + size, y + size / 2);
    ctx.quadraticCurveTo(x + size, y, x + size / 2, y);
    ctx.quadraticCurveTo(x, y, x, y + size / 4);
    ctx.closePath();
  }

  // Animation Loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw & Twinkle Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.opacity += s.twinkleSpeed;
      if (s.opacity > 1 || s.opacity < 0) {
        s.twinkleSpeed = -s.twinkleSpeed;
      }
      // Star drift
      s.x += s.driftX;
      s.y += s.driftY;

      // Wrap stars around screen borders
      if (s.x < 0) s.x = width;
      if (s.x > width) s.x = 0;
      if (s.y < 0) s.y = height;
      if (s.y > height) s.y = 0;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, s.opacity)})`;
      ctx.shadowBlur = s.radius * 4;
      ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
      ctx.fill();
    }
    ctx.shadowBlur = 0; // Reset shadow for efficiency

    // 2. Draw & Rise Hearts
    if (hearts.length < maxHearts && Math.random() < 0.02) {
      hearts.push(createHeart());
    }

    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.y -= h.speedY;
      h.swingPhase += h.swingSpeed;
      const currentX = h.x + Math.sin(h.swingPhase) * h.swingRange;

      // Slow fade near top
      if (h.y < height * 0.4) {
        h.opacity -= 0.002;
      }

      if (h.y < -50 || h.opacity <= 0) {
        hearts.splice(i, 1);
        continue;
      }

      ctx.save();
      drawHeartPath(ctx, currentX, h.y, h.size);
      ctx.fillStyle = `rgba(255, 42, 104, ${h.opacity})`;
      ctx.shadowBlur = h.size * 0.8;
      ctx.shadowColor = "rgba(255, 42, 104, 0.4)";
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animate);
  }

  initStars();
  animate();
}

/* ==========================================================================
   Narrative Slide Transitions
   ========================================================================== */
function initNarrativeSlides() {
  // Start Section 1 text reveals automatically
  triggerSlideTexts(1);

  // Trigger slide transition on clicking button 1
  document.getElementById("start-story-btn").addEventListener("click", () => {
    transitionToSlide(2);
    // Request AudioContext start (user interactive input is required by browsers)
    tryResumeAudio();
  });

  // Slide 2 to Slide 3
  document.getElementById("to-slide3-btn").addEventListener("click", () => {
    transitionToSlide(3);
  });

  // Slide 3 to Slide 4
  document.getElementById("to-slide4-btn").addEventListener("click", () => {
    transitionToSlide(4);
  });
}

function transitionToSlide(targetIndex) {
  const currentSlideEl = document.getElementById(`slide-${currentSlide}`);
  const targetSlideEl = document.getElementById(`slide-${targetIndex}`);

  if (!currentSlideEl || !targetSlideEl) return;

  // Add exit class to animate current slide out (slide up/fade)
  currentSlideEl.classList.remove("active");
  currentSlideEl.classList.add("past-inactive");

  // Prepare and fade in target slide
  targetSlideEl.classList.remove("next-inactive");
  targetSlideEl.classList.add("active");

  currentSlide = targetIndex;

  // Trigger text reveal animations inside the target slide
  triggerSlideTexts(targetIndex);
}

// Sequential text reveals inside current active slide
function triggerSlideTexts(slideIndex) {
  const slide = document.getElementById(`slide-${slideIndex}`);
  if (!slide) return;

  // Clear any active timers from previous transitions to prevent overlaps
  activeTimers.forEach(timerId => clearTimeout(timerId));
  activeTimers = [];

  // Find all paragraphs/titles configured to reveal
  const paragraphs = slide.querySelectorAll(".reveal-paragraph");
  paragraphs.forEach(p => {
    p.classList.remove("animate");
    const delay = parseFloat(p.getAttribute("data-delay") || 0);
    const timerId = setTimeout(() => {
      p.classList.add("animate");
    }, delay * 1000);
    activeTimers.push(timerId);
  });

  // Find and animate delayed buttons inside slide
  const btnWrapper = slide.querySelector(".button-wrapper.delay-btn-reveal");
  if (btnWrapper) {
    btnWrapper.classList.remove("animate");
    let delay = 3.0; // Fallback
    const styleAttr = btnWrapper.getAttribute("style") || "";
    const match = styleAttr.match(/--btn-delay:\s*([0-9.]+)\s*s/);
    if (match) {
      delay = parseFloat(match[1]);
    }
    const timerId = setTimeout(() => {
      btnWrapper.classList.add("animate");
    }, delay * 1000);
    activeTimers.push(timerId);
  }
}

/* ==========================================================================
   Ambient Audio & Synth Pad Engine (Web Audio API)
   ========================================================================== */
function initAudioController() {
  const toggleBtn = document.getElementById("audio-toggle-btn");
  const playIcon = toggleBtn.querySelector(".icon-play");
  const pauseIcon = toggleBtn.querySelector(".icon-pause");
  const btnText = toggleBtn.querySelector(".audio-btn-text");

  toggleBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  function playMusic() {
    isMusicPlaying = true;
    toggleBtn.classList.add("playing");
    playIcon.classList.add("hidden");
    pauseIcon.classList.remove("hidden");
    btnText.textContent = "Pause Music";

    if (CONFIG.audioUrl) {
      // Play custom MP3 URL
      if (!audioPlayingElement) {
        audioPlayingElement = new Audio(CONFIG.audioUrl);
        audioPlayingElement.loop = true;
      }
      audioPlayingElement.play().catch(e => console.log("Audio load error:", e));
    } else {
      // Start Real-Time Web Audio Synthesizer Loop
      startSynthesizer();
    }
  }

  function pauseMusic() {
    isMusicPlaying = false;
    toggleBtn.classList.remove("playing");
    playIcon.classList.remove("hidden");
    pauseIcon.classList.add("hidden");
    btnText.textContent = "Play Music";

    if (audioPlayingElement) {
      audioPlayingElement.pause();
    } else {
      stopSynthesizer();
    }
  }

  // Exposed handles for global resume triggered by click events
  window.tryResumeAudio = () => {
    if (isMusicPlaying) {
      if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
      }
    }
  };
}

// Start Synthesizer (Lush, slow ambient cinematic pad loops)
function startSynthesizer() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  // Chord Progression Definitions (Lush slow pad chords)
  // Chord notes mapped to standard pitch frequencies (Hz)
  const progressions = [
    // 1. D Minor 9 Chord (Deep, mysterious, hopeful)
    [73.42, 146.83, 174.61, 220.00, 261.63, 329.63], // D2, D3, F3, A3, C4, E4
    // 2. Bb Major 9 Chord (Soft, expanding)
    [58.27, 116.54, 146.83, 174.61, 220.00, 261.63], // Bb1, Bb2, D3, F3, A3, C4
    // 3. F Major 9 Chord (Beautiful resolution, starry)
    [43.65, 87.31, 130.81, 164.81, 196.00, 261.63],  // F1, F2, C3, E3, G3, C4
    // 4. A 7th Sus Chord resolving to A Major (Pensive tension)
    [55.00, 110.00, 164.81, 196.00, 277.18, 329.63]   // A1, A2, E3, G3, C#4, E4
  ];

  let currentChordIndex = 0;
  const chordDuration = 8.5; // seconds per chord progression

  function playNextChord() {
    const chordNotes = progressions[currentChordIndex];
    triggerSynthPad(chordNotes, chordDuration);
    currentChordIndex = (currentChordIndex + 1) % progressions.length;
  }

  // Play immediately and schedule loop
  playNextChord();
  synthInterval = setInterval(playNextChord, (chordDuration - 1.5) * 1000); // 1.5s overlap crossfade
}

function stopSynthesizer() {
  if (synthInterval) {
    clearInterval(synthInterval);
    synthInterval = null;
  }
  // Smoothly fade out remaining active oscillators
  const fadeOutTime = 1.8;
  currentSynthNodes.forEach(node => {
    try {
      const now = audioContext.currentTime;
      node.gainNode.gain.cancelScheduledValues(now);
      node.gainNode.gain.setValueAtTime(node.gainNode.gain.value, now);
      node.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + fadeOutTime);
      setTimeout(() => {
        try {
          node.osc.stop();
        } catch(e) {}
      }, fadeOutTime * 1000 + 100);
    } catch(e) {}
  });
  currentSynthNodes = [];
}

// Generate an individual note envelope layered inside a low-pass filter filter system
function triggerSynthPad(notes, duration) {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  // Custom Lowpass Filter to create warm cinematic analog texture
  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 1.0;
  filter.frequency.setValueAtTime(450, now);
  // Modulate filter frequency slowly to mimic vintage synthesizer pads
  filter.frequency.exponentialRampToValueAtTime(800, now + duration / 2);
  filter.frequency.exponentialRampToValueAtTime(450, now + duration);

  // Dynamic Sub gain node for absolute safety
  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(0.24 / notes.length, now + 3.0); // 3.0s Fade In (Attack)
  masterGain.gain.setValueAtTime(0.24 / notes.length, now + duration - 3.5);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration); // 3.5s Fade Out (Release)

  // Direct Stereo delay effect simulator for lush spatial feel
  const delay = audioContext.createDelay();
  delay.delayTime.value = 0.45;
  const delayGain = audioContext.createGain();
  delayGain.gain.value = 0.28; // feedback gain
  
  masterGain.connect(filter);
  filter.connect(audioContext.destination);

  // Set up delay loop
  filter.connect(delay);
  delay.connect(delayGain);
  delayGain.connect(delay); // feedback hookup
  delayGain.connect(audioContext.destination);

  // Spawn Oscillators
  notes.forEach((freq, index) => {
    const osc = audioContext.createOscillator();
    const oscGain = audioContext.createGain();
    
    // Mix triangle (warm woodwinds) and sine (pure fundamentals)
    osc.type = index % 2 === 0 ? "triangle" : "sine";
    
    // Detune oscillators slightly to create natural chorus/phasing width
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 12, now); // detune in cents

    osc.connect(oscGain);
    oscGain.connect(masterGain);
    
    osc.start(now);
    
    // Program absolute stop time
    osc.stop(now + duration + 0.2);

    // Keep handles to manage pause events
    currentSynthNodes.push({
      osc: osc,
      gainNode: masterGain
    });
  });

  // Cleanup reference lists when duration has expired
  setTimeout(() => {
    currentSynthNodes = currentSynthNodes.filter(node => {
      try {
        return node.osc.frequency.value !== notes[0];
      } catch(e) {
        return false;
      }
    });
  }, (duration + 1) * 1000);
}

// Sparkly Harp Chime effect when YES is clicked
function playChimeSound() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const now = audioContext.currentTime;
  // Beautiful major pentatonic arpeggio (C5, E5, G5, A5, C6)
  const notes = [523.25, 659.25, 783.99, 880.00, 1046.50];
  
  notes.forEach((freq, index) => {
    const timeOffset = index * 0.08; // Arpeggio rolling speed
    const noteTime = now + timeOffset;

    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, noteTime);
    
    gainNode.gain.setValueAtTime(0, noteTime);
    gainNode.gain.linearRampToValueAtTime(0.18, noteTime + 0.02); // fast attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.8); // release

    osc.connect(gainNode);
    gainNode.connect(audioContext.destination);

    osc.start(noteTime);
    osc.stop(noteTime + 0.95);
  });
}

/* ==========================================================================
   Section 4 — The Proposal State Machine (YES/NO Clicks)
   ========================================================================== */
function initProposalInteraction() {
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const feedbackText = document.getElementById("no-feedback-text");

  // Keep starting sizes
  let yesScale = 1.0;
  let noScale = 1.0;

  noBtn.addEventListener("click", () => {
    noClickCount++;
    
    if (noClickCount <= 4) {
      // Trigger browser audio context checks
      tryResumeAudio();
      
      // Update feedback prompt text
      feedbackText.classList.remove("animate");
      // Force layout reflow to restart CSS animations cleanly
      void feedbackText.offsetWidth; 
      feedbackText.textContent = noFeedbacks[noClickCount - 1];
      feedbackText.classList.add("animate");
      
      // Playful scaling adjustments
      if (noClickCount === 1) {
        yesScale = 1.25;
        yesBtn.style.setProperty("--yes-scale", yesScale);
      } else if (noClickCount === 2) {
        yesScale = 1.65;
        yesBtn.style.setProperty("--yes-scale", yesScale);
      } else if (noClickCount === 3) {
        yesScale = 2.1;
        noScale = 0.65;
        yesBtn.style.setProperty("--yes-scale", yesScale);
        noBtn.style.setProperty("--no-scale", noScale);
      } else if (noClickCount === 4) {
        // Pop/Fat bounce disappearance
        noBtn.classList.add("no-btn-pop-fat");
        yesScale = 2.75;
        yesBtn.style.setProperty("--yes-scale", yesScale);
        
        // Lock out NO button interaction completely
        setTimeout(() => {
          noBtn.classList.add("hidden");
        }, 700);
      }
    }
  });

  yesBtn.addEventListener("click", () => {
    // Sparkly chime synthesis arpeggio
    playChimeSound();
    
    // Trigger visual confetti explosion
    triggerCelebrationBurst(yesBtn);
    
    // Short dramatic delay to enjoy the confetti shower before final reveal
    setTimeout(() => {
      transitionToSlide(5);
    }, 2800);
  });
}

/* ==========================================================================
   Visual Canvas Confetti and Hearts Burst Engine
   ========================================================================== */
let isCelebrationRunning = false;
let celebrationParticles = [];

function triggerCelebrationBurst(originElement) {
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = (canvas.width = window.innerWidth);
    height = (canvas.height = window.innerHeight);
  });

  const rect = originElement.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  isCelebrationRunning = true;
  celebrationParticles = [];

  // Generate Confetti shapes
  const totalConfetti = 180;
  const colors = ["#ff2a68", "#ffd700", "#ff4d88", "#ff99bb", "#ffffff", "#e6005c"];

  for (let i = 0; i < totalConfetti; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 15 + 6;
    celebrationParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - Math.random() * 3, // slightly upward force
      radius: Math.random() * 4 + 3,
      shape: Math.random() < 0.4 ? "circle" : "square",
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: 1,
      rotation: Math.random() * 360,
      spin: Math.random() * 8 - 4,
      gravity: 0.18,
      drag: 0.97
    });
  }

  // Generate Beating/Exploding Hearts
  const totalHearts = 90;
  for (let i = 0; i < totalHearts; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 12 + 4;
    celebrationParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - Math.random() * 5, // high upward force
      size: Math.random() * 14 + 8,
      shape: "heart",
      color: Math.random() < 0.8 ? "#ff2a68" : "#ff0044",
      opacity: 1,
      rotation: Math.random() * 0.4 - 0.2, // slight rotation swing
      gravity: 0.15,
      drag: 0.96
    });
  }

  // Heart drawing path utility
  function drawHeart(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y + size / 4);
    ctx.quadraticCurveTo(x, y, x - size / 2, y);
    ctx.quadraticCurveTo(x - size, y, x - size, y + size / 2);
    ctx.quadraticCurveTo(x - size, y + size * 0.9, x, y + size * 1.4);
    ctx.quadraticCurveTo(x + size, y + size * 0.9, x + size, y + size / 2);
    ctx.quadraticCurveTo(x + size, y, x + size / 2, y);
    ctx.quadraticCurveTo(x, y, x, y + size / 4);
    ctx.closePath();
  }

  function renderCelebration() {
    if (!isCelebrationRunning) return;
    ctx.clearRect(0, 0, width, height);

    let activeParticles = 0;

    for (let i = 0; i < celebrationParticles.length; i++) {
      const p = celebrationParticles[i];
      if (p.opacity <= 0) continue;

      activeParticles++;
      
      // Update Physics
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.opacity -= 0.008; // slow fade out

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "square") {
        ctx.translate(p.x, p.y);
        p.rotation += p.spin;
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
      } else if (p.shape === "heart") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        drawHeart(ctx, 0, 0, p.size);
        ctx.shadowBlur = p.size * 0.5;
        ctx.shadowColor = p.color;
        ctx.fill();
      }
      ctx.restore();
    }

    if (activeParticles > 0) {
      requestAnimationFrame(renderCelebration);
    } else {
      isCelebrationRunning = false;
      ctx.clearRect(0, 0, width, height);
    }
  }

  renderCelebration();
}

/* ==========================================================================
   Section 5 — Polaroid Frame & Photo Upload Persistence
   ========================================================================== */
function initPolaroidPhotoSlot() {
  const polaroid = document.getElementById("polaroid-interactive-frame");
  const fileInput = document.getElementById("photo-file-input");
  const fallbackGraphic = document.getElementById("polaroid-canvas-placeholder");
  const realImg = document.getElementById("polaroid-real-img");

  // Load existing uploaded photo from local storage if available
  const savedPhoto = localStorage.getItem(CONFIG.localStoragePhotoKey);
  if (savedPhoto) {
    realImg.src = savedPhoto;
    realImg.classList.remove("hidden");
    fallbackGraphic.classList.add("hidden");
  }

  // Open file selector when clicking the Polaroid frame
  polaroid.addEventListener("click", () => {
    fileInput.click();
  });

  // Handle selected file loading & persistence
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        const base64Data = event.target.result;
        
        // Show image immediately in UI
        realImg.src = base64Data;
        realImg.classList.remove("hidden");
        fallbackGraphic.classList.add("hidden");

        // Persist to local storage so it remains visible on revisit/refresh
        try {
          localStorage.setItem(CONFIG.localStoragePhotoKey, base64Data);
        } catch(error) {
          // LocalStorage might exceed quota limit for large photos
          console.warn("Storage warning: Photo base64 data too large to save.", error);
        }
      };
      reader.readAsDataURL(file);
    }
  });
}
