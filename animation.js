/* ==========================================================================
   animations.js  —  "Gemini-inspired" animation controller
   Purely additive: only appends classes/elements and listens to events.
   Does not modify existing DOM structure or other scripts.
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ------------------------------------------------------------------
     1. Page load animation
     ------------------------------------------------------------------ */
  document.body.classList.add("anim-preload");

  window.addEventListener("load", function () {
    requestAnimationFrame(function () {
      document.body.classList.remove("anim-preload");
      document.body.classList.add("anim-loaded");
      var app = document.getElementById("app");
      if (app) app.classList.add("anim-page-enter");
    });
  });

  /* ------------------------------------------------------------------
     2. Ambient gradient-blob field (Gemini-style floating orbs)
     ------------------------------------------------------------------ */
  function initOrbField() {
    var field = document.createElement("div");
    field.id = "gemini-orb-field";
    field.innerHTML =
      '<div class="gemini-orb gemini-orb--a"></div>' +
      '<div class="gemini-orb gemini-orb--b"></div>' +
      '<div class="gemini-orb gemini-orb--c"></div>';
    document.body.insertBefore(field, document.body.firstChild);

    requestAnimationFrame(function () {
      field.classList.add("is-ready");
    });

    if (reduceMotion) return;

    // Subtle parallax: orbs drift slightly toward the pointer
    var supportsHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!supportsHover) return;

    var orbs = field.querySelectorAll(".gemini-orb");
    var targetX = 0,
      targetY = 0,
      curX = 0,
      curY = 0;
    var raf = null;

    function loop() {
      curX += (targetX - curX) * 0.04;
      curY += (targetY - curY) * 0.04;
      orbs.forEach(function (orb, i) {
        var depth = (i + 1) * 6;
        orb.style.marginLeft = curX * depth + "px";
        orb.style.marginTop = curY * depth + "px";
      });
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener("mousemove", function (e) {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) loop();
    });
  }

  /* ------------------------------------------------------------------
     3. Scroll reveal system (IntersectionObserver) — blur + rise
     ------------------------------------------------------------------ */
  function initScrollReveal() {
    var autoTargets = [
      { sel: ".welcome-logo", type: "scale" },
      { sel: ".landing-prompt-box", type: "scale" },
      { sel: ".suggestion-card", type: "fade-up" },
      { sel: ".sidebar-header", type: "fade-down" },
      { sel: ".landing-nav-item", type: "fade-left" }
    ];

    autoTargets.forEach(function (t) {
      var els = document.querySelectorAll(t.sel);
      els.forEach(function (el, i) {
        if (!el.hasAttribute("data-reveal")) {
          el.setAttribute("data-reveal", t.type);
          el.setAttribute("data-reveal-index", i);
          el.style.setProperty("--reveal-delay", (i % 6) * 90);
        }
      });
    });

    var targets = document.querySelectorAll("[data-reveal]");

    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-revealed");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     4. Navbar scroll behavior
     ------------------------------------------------------------------ */
  function initTopbarScroll() {
    var topbar = document.querySelector(".topbar");
    if (!topbar) return;

    var lastY = window.scrollY;
    var ticking = false;

    function onScroll() {
      var currentY = window.scrollY;

      if (currentY > 8) {
        topbar.classList.add("anim-scrolled");
      } else {
        topbar.classList.remove("anim-scrolled");
      }

      if (currentY > lastY && currentY > 120) {
        topbar.classList.add("anim-hide");
      } else {
        topbar.classList.remove("anim-hide");
      }

      lastY = currentY;
      ticking = false;
    }

    document.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(onScroll);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
     5. Scroll progress bar
     ------------------------------------------------------------------ */
  function initScrollProgress() {
    var bar = document.createElement("div");
    bar.id = "scroll-progress-bar";
    document.body.appendChild(bar);

    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + "%";
    }

    document.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ------------------------------------------------------------------
     6. 3D tilt on the prompt box
     ------------------------------------------------------------------ */
  function initTiltEffect() {
    var supportsHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!supportsHover || reduceMotion) return;

    var box = document.querySelector(".landing-prompt-box .composer");
    var wrapper = document.querySelector(".landing-prompt-box");
    if (!box || !wrapper) return;

    var maxTilt = 4;

    wrapper.addEventListener("mousemove", function (e) {
      var rect = wrapper.getBoundingClientRect();
      var relX = (e.clientX - rect.left) / rect.width - 0.5;
      var relY = (e.clientY - rect.top) / rect.height - 0.5;

      box.style.transform =
        "rotateX(" +
        relY * -maxTilt * 2 +
        "deg) rotateY(" +
        relX * maxTilt * 2 +
        "deg) translateY(-2px)";
    });

    wrapper.addEventListener("mouseleave", function () {
      box.style.transform = "rotateX(0) rotateY(0) translateY(0)";
    });
  }

  /* ------------------------------------------------------------------
     7. Suggestion card 3D tilt
     ------------------------------------------------------------------ */
  function initCardTilt() {
    var supportsHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!supportsHover || reduceMotion) return;

    var cards = document.querySelectorAll(".suggestion-card");
    var maxTilt = 5;

    cards.forEach(function (card) {
      card.style.transformStyle = "preserve-3d";
      card.style.willChange = "transform";

      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var relX = (e.clientX - rect.left) / rect.width - 0.5;
        var relY = (e.clientY - rect.top) / rect.height - 0.5;

        card.style.transform =
          "perspective(700px) rotateX(" +
          relY * -maxTilt * 2 +
          "deg) rotateY(" +
          relX * maxTilt * 2 +
          "deg) translateY(-8px) scale(1.02)";
      });

      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------
     8. Magnetic buttons — login/signup gently follow the cursor
     ------------------------------------------------------------------ */
  function initMagneticButtons() {
    var supportsHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!supportsHover || reduceMotion) return;

    var buttons = document.querySelectorAll(
      ".landing-auth-buttons .login-btn, .landing-auth-buttons .signup-btn"
    );

    buttons.forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var rect = btn.getBoundingClientRect();
        var relX = e.clientX - rect.left - rect.width / 2;
        var relY = e.clientY - rect.top - rect.height / 2;
        btn.style.transform =
          "translate(" + relX * 0.25 + "px," + relY * 0.35 + "px)";
      });

      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------
     9. Button ripple micro-interaction
     ------------------------------------------------------------------ */
  function initRipple() {
    var buttons = document.querySelectorAll(
      ".landing-auth-buttons .login-btn, .landing-auth-buttons .signup-btn"
    );

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.classList.remove("anim-ripple");
        void btn.offsetWidth;
        btn.classList.add("anim-ripple");
      });
    });
  }

  /* ------------------------------------------------------------------
     10. Smooth-scroll for in-page anchors
     ------------------------------------------------------------------ */
  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var targetId = link.getAttribute("href");
        if (!targetId || targetId === "#") return;
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start"
          });
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  function init() {
    initOrbField();
    initScrollReveal();
    initTopbarScroll();
    initScrollProgress();
    initTiltEffect();
    initCardTilt();
    initMagneticButtons();
    initRipple();
    initSmoothAnchors();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();