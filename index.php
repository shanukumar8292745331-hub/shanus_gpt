<?php require __DIR__ . '/auth_guard.php'; ?>
<!DOCTYPE html>
<html lang="en" data-theme="dark">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#030712" />
  <meta name="description" content="SHANU'S GPT — a premium, AI chatbot powered by Google Gemini." />
  <meta name="robots" content="noindex, nofollow" />
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect width='24' height='24' rx='6' fill='%2310a37f' /><path d='M12 3L13.5 10.5L21 12L13.5 13.5L12 21L10.5 13.5L3 12L10.5 10.5L12 3Z' fill='white' /></svg>" />
  <title>SHANU'S GPT | Professional AI</title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  
  <link rel="stylesheet" href="index.css" />
  <script src="animation.js"></script>
  <link rel="stylesheet" href="animation.css" />
  
  <style>
      .composer-wrap {
      background: transparent !important;
      background-image: none !important;
    }
    
    .composer-wrap::before {
      display: none !important;
    }
    /* --- CORE PROFESSIONAL TYPOGRAPHY & LAYOUT --- */
    body {
      font-family: 'Inter', sans-serif;
      background-color: #030712;
      color: #f8fafc;
    }

    /* --- SUGGESTION CARDS --- */
    .landing-suggestions, .suggestions {
      width: 100%;
      max-width: 720px;
      margin: 0 auto 20px auto;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }

    .suggestion-card {
      background: rgba(15, 23, 42, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 16px;
      text-align: left;
      transition: all 0.3s ease;
      backdrop-filter: blur(8px);
    }
    .suggestion-card:hover {
      background: rgba(30, 41, 59, 0.6);
      border-color: rgba(59, 130, 246, 0.3);
      transform: translateY(-2px);
    }

    .suggestion-title {
      display: block;
      color: #f1f5f9;
      font-weight: 500;
      font-size: 14px;
      margin-bottom: 4px;
    }

    .suggestion-desc {
      color: #64748b;
      font-size: 13px;
    }

    /* --- GLASSMORPHISM SIDEBAR & TOPBAR --- */
    .sidebar {
      background: rgba(3, 7, 18, 0.65) !important;
      backdrop-filter: blur(24px) !important;
      -webkit-backdrop-filter: blur(24px) !important;
      border-right: 1px solid rgba(255, 255, 255, 0.04) !important;
      z-index: 10;
    }

    .topbar {
      background: linear-gradient(to bottom, rgba(3, 7, 18, 0.9), transparent) !important;
      border-bottom: none !important;
      padding: 20px 24px !important;
      position: relative !important;
      z-index: 100 !important;
    }

    /* --- PROFESSIONAL FLUID BACKGROUND --- */
    .premium-bg-wrapper {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: -1;
      background: #030712;
      overflow: hidden;
    }

    .corporate-glow {
      position: absolute;
      width: 1000px;
      height: 1000px;
      border-radius: 50%;
      filter: blur(150px);
      opacity: 0.25;
      pointer-events: none;
    }
    
    .glow-1 {
      top: -30%;
      right: -10%;
      background: radial-gradient(circle, #1e3a8a 0%, transparent 60%);
      animation: gentleFloat1 18s ease-in-out infinite alternate;
    }
    
    .glow-2 {
      bottom: -30%;
      left: -10%;
      background: radial-gradient(circle, #0284c7 0%, transparent 60%);
      animation: gentleFloat2 22s ease-in-out infinite alternate;
    }

    #professional-particles {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }

    .app, .main { background: transparent !important; }

    @keyframes gentleFloat1 {
      0% { transform: translate(0px, 0px) scale(0.9); }
      50% { transform: translate(-50px, 60px) scale(1.1); }
      100% { transform: translate(30px, -40px) scale(0.95); }
    }
    @keyframes gentleFloat2 {
      0% { transform: translate(0px, 0px) scale(1.1); }
      50% { transform: translate(60px, -60px) scale(0.9); }
      100% { transform: translate(-40px, 40px) scale(1.05); }
    }
    
    .floating-logo {
        animation: subtleFloat 6s ease-in-out infinite;
    }
    @keyframes subtleFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-8px); }
    }

    /* --- ADAPTATIONS FOR CHAT APP FUNCTIONALITY --- */
    #welcome {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0 20px 70px;
      text-align: center;
      overflow: visible;
      animation: welcomeFadeIn 1s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    #composer {
      background: rgba(15, 23, 42, 0.6) !important;
      backdrop-filter: blur(16px) !important;
      border: 1px solid rgba(255, 255, 255, 0.08) !important;
      border-radius: 16px !important;
      box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.5) !important;
      transition: all 0.3s ease !important;
    }
    
    #composer:focus-within {
      border-color: rgba(59, 130, 246, 0.4) !important;
      box-shadow: 0 15px 50px -10px rgba(37, 99, 235, 0.15) !important;
    }
    
  </style>
</head>

<body>
  <!-- BACKGROUND LAYERS -->
  <div class="premium-bg-wrapper">
    <div class="corporate-glow glow-1"></div>
    <div class="corporate-glow glow-2"></div>
    <canvas id="professional-particles"></canvas>
  </div>

  <div class="app" id="app">
    <!-- Mobile overlay -->
    <div class="overlay" id="overlay" aria-hidden="true"></div>

    <!-- Sidebar -->
    <aside class="sidebar" id="sidebar" aria-label="Chat history">
      <div class="sidebar-header">
        <div class="brand">
          <div class="brand-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
              <path d="M12 2l2.4 6.9L21 11l-6.6 2.1L12 20l-2.4-6.9L3 11l6.6-2.1L12 2z" fill="currentColor" />
            </svg>
          </div>
          <span class="brand-name">SHANU'S GPT</span>
        </div>
        <button class="icon-btn sidebar-close" id="sidebarClose" aria-label="Close sidebar">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <button class="new-chat-btn" id="newChatBtn">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        New chat
      </button>

      <nav class="history" id="history" aria-label="Previous conversations"></nav>

      <div class="sidebar-footer" style="border-top: none;">
        <a href="logout.php" class="footer-btn" aria-label="Log out">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          Log out
        </a>
        <button class="footer-btn danger" id="clearChatBtn">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" />
            <path d="M10 11v6M14 11v6" />
          </svg>
          Clear chat
        </button>
      </div>
    </aside>

    <!-- Main -->
    <main class="main">
      <header class="topbar">
        <button class="icon-btn" id="menuBtn" aria-label="Open sidebar">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
        <div class="topbar-title" style="font-weight: 600; color: #e2e8f0;"></div>
       <!-- Theme button hidden to force Dark Mode only -->
        <button class="icon-btn theme-toggle" id="themeToggle" aria-label="Toggle theme" style="display: none !important;">
          <svg class="icon-moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
          <svg class="icon-sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        </button>
      </header>

      <div class="chat-scroll" id="chatScroll">
        <div class="messages" id="messages" role="log" aria-live="polite" aria-label="Chat messages"></div>

        <!-- Welcome / empty state -->
        <div class="welcome" id="welcome">
          <div class="welcome-logo floating-logo reveal-up stagger-1" aria-hidden="true" style="display: flex; justify-content: center; align-items: center; width: 64px; height: 64px; margin-bottom: 12px; background-color: #10a37f; box-shadow: 0 0 45px 10px rgba(16, 163, 127, 0.35); border-radius: 18px; opacity: 1 !important; visibility: visible !important;">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none">
              <path d="M12 3L13.5 10.5L21 12L13.5 13.5L12 21L10.5 13.5L3 12L10.5 10.5L12 3Z" fill="#ffffff" />
            </svg>
          </div>
          <div class="reveal-up stagger-2" style="font-size: 16px; font-weight: 700; color: #10a37f; letter-spacing: 1.5px; margin-bottom: 24px; opacity: 1 !important; visibility: visible !important;">
            SHANU'S GPT
          </div>
          <h1 class="welcome-title reveal-up stagger-3" style="margin-top: 0px; margin-bottom: 12px; font-weight: 600; font-size: 42px; color: #f8fafc; letter-spacing: -0.5px;">How can I help you today?</h1>
          <p class="welcome-sub reveal-up stagger-4" style="margin-bottom: 48px; font-size: 16px; color: #94a3b8; font-weight: 400;">Ask me anything... even the weird stuff.</p>
          
          <div class="suggestions reveal-up stagger-5" id="suggestions">
            <button class="suggestion-card" data-prompt="Explain quantum computing in simple terms">
              <span class="suggestion-title">Explain a concept</span>
              <span class="suggestion-desc">Quantum computing in simple terms</span>
            </button>
            <button class="suggestion-card" data-prompt="Write a professional email asking for a project deadline extension">
              <span class="suggestion-title">Draft an email</span>
              <span class="suggestion-desc">Ask for a deadline extension</span>
            </button>
            <button class="suggestion-card" data-prompt="Give me a 7-day beginner workout plan">
              <span class="suggestion-title">Make a plan</span>
              <span class="suggestion-desc">7-day beginner workout</span>
            </button>
            <button class="suggestion-card" data-prompt="Write a Python function to check if a string is a palindrome">
              <span class="suggestion-title">Write some code</span>
              <span class="suggestion-desc">Palindrome checker in Python</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Composer -->
      <div class="composer-wrap">
        <div class="composer" id="composer">
          <div class="image-preview" id="imagePreview" hidden>
            <img id="previewImg" alt="Selected image preview" />
            <button class="remove-image" id="removeImage" aria-label="Remove image">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div class="composer-row">
            <button class="icon-btn attach-btn" id="attachBtn" aria-label="Upload image">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a5 5 0 01-7.07-7.07l9.19-9.19a3 3 0 014.24 4.24l-9.2 9.19a1 1 0 01-1.41-1.41l8.49-8.49" />
              </svg>
            </button>
            <input type="file" id="fileInput" accept="image/png,image/jpeg,image/jpg,image/webp" hidden />
            <textarea id="input" class="input" rows="1" placeholder="Message SHANU'S GPT..." autocomplete="off" aria-label="Type your message"></textarea>
            <button class="send-btn" id="sendBtn" aria-label="Send message" disabled>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
            <button class="send-btn stop-btn" id="stopBtn" aria-label="Stop generating" hidden>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            </button>
          </div>
        </div>
        <p class="disclaimer">SHANU'S GPT can make mistakes. Consider checking important information.</p>
      </div>
    </main>
  </div>

  <!-- Toast -->
  <div class="toast" id="toast" role="status" aria-live="polite" hidden></div>

  <script src="index.js"></script>
  
  <!-- PROFESSIONAL FLUID ANIMATION SCRIPT -->
  <script>
    const canvas = document.getElementById('professional-particles');
    const ctx = canvas.getContext('2d');

    let particlesArray = [];
    let ripples = [];
    const numberOfParticles = 90;

    let mouse = { x: null, y: null, radius: 150 };
    
    window.addEventListener('mousemove', (e) => { mouse.x = e.x; mouse.y = e.y; });
    window.addEventListener('mouseout', () => { mouse.x = null; mouse.y = null; });
    window.addEventListener('mousedown', (e) => {
        ripples.push(new Ripple(e.x, e.y));
        particlesArray.forEach(p => {
            let dx = p.x - e.x;
            let dy = p.y - e.y;
            let dist = Math.hypot(dx, dy);
            if (dist < 250) {
                p.vx += (dx / dist) * 4; 
                p.vy += (dy / dist) * 4;
            }
        });
    });

    function initCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', initCanvas);
    initCanvas();

    class Ripple {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.radius = 0;
            this.opacity = 0.6;
        }
        update() {
            this.radius += 4;
            this.opacity -= 0.015;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, this.opacity);
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
    }

    class CorporateNode {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        if (Math.abs(this.vx) > 0.8) this.vx *= 0.95;
        if (Math.abs(this.vy) > 0.8) this.vy *= 0.95;

        if (mouse.x !== null && mouse.y !== null) {
          let dx = mouse.x - this.x;
          let dy = mouse.y - this.y;
          let dist = Math.hypot(dx, dy);
          
          if (dist < mouse.radius) {
            let force = (mouse.radius - dist) / mouse.radius;
            this.x -= (dx / dist) * force * 1.2;
            this.y -= (dy / dist) * force * 1.2;
          }
        }
      }

      draw() {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawNeuralNetwork() {
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a + 1; b < particlesArray.length; b++) {
          let dx = particlesArray[a].x - particlesArray[b].x;
          let dy = particlesArray[a].y - particlesArray[b].y;
          let dist = Math.hypot(dx, dy);

          if (dist < 150) {
            let opacity = (1 - (dist / 150)) * 0.25;
            ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function setup() {
      particlesArray = [];
      ripples = [];
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new CorporateNode());
      }
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawNeuralNetwork();
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
          ripples[i].update();
          ripples[i].draw();
          if (ripples[i].opacity <= 0) ripples.splice(i, 1);
      }
      requestAnimationFrame(loop);
    }

    setup();
    loop();
  </script>
</body>

</html>