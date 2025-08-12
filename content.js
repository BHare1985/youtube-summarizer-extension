(() => {
  "use strict";

  const BUTTON_CLASS = "yt-copy-url-btn";
  const BUTTON_EMOJI = "🪄";
  const BUTTON_EMOJI_OPENING = "⏳";
  const GEMINI_URL = "https://gemini.google.com/app";
  const STORAGE_KEY_PROMPT = "geminiPromptForNextLoad";

  const BUTTON_STYLE = `
    a.yt-lockup-view-model-wiz__content-image {
      position: relative !important;
    }
    .yt-copy-url-btn {
      position: absolute;
      top: 4px;
      left: 4px;
      background: none;
      border: none;
      padding: 0;
      margin: 0;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      color: #065fd4;
      z-index: 10;
      transition: opacity 0.2s ease, color 0.2s ease;
      opacity: 0;
    }
    a.yt-lockup-view-model-wiz__content-image:hover .yt-copy-url-btn {
      opacity: 0.8;
    }
    .yt-copy-url-btn:hover {
      color: #0a89f4;
      opacity: 1 !important;
    }
    .yt-copy-url-btn:active {
      color: #044180;
    }
    .yt-copy-url-btn:disabled {
      opacity: 0.5 !important;
      cursor: not-allowed;
    }
  `;

  function injectStyle() {
    if (!document.getElementById("yt-copy-url-btn-style")) {
      const style = document.createElement("style");
      style.id = "yt-copy-url-btn-style";
      style.textContent = BUTTON_STYLE;
      document.head.appendChild(style);
    }
  }

  function getAllThumbnails() {
    return Array.from(document.querySelectorAll('a.yt-lockup-view-model-wiz__content-image[href^="/watch?v="]'));
  }

  function getVideoUrl(thumbAnchor) {
    return `${window.location.origin}${thumbAnchor.getAttribute("href")}`;
  }

  function createSummarizeButton(videoUrl) {
    const btn = document.createElement("button");
    btn.className = BUTTON_CLASS;
    btn.textContent = BUTTON_EMOJI;
    btn.title = "Summarize video with Gemini";
    btn.type = "button";
    btn.tabIndex = 0;
    
    btn.addEventListener("click", async (e) => {
      e.preventDefault();      // Prevent link navigation
      e.stopPropagation();     // Prevent event bubbling to link
      
      if (btn.disabled) return;
      
      const originalEmoji = btn.textContent;
      btn.textContent = BUTTON_EMOJI_OPENING;
      btn.disabled = true;
      
      try {
        // Create the prompt for Gemini
        const promptText = `${videoUrl} In a brief paragraph, what is this YouTube video about?`;
        
        // Store the prompt in extension storage
        await (typeof browser !== "undefined" ? browser : chrome).storage.local.set({ 
          [STORAGE_KEY_PROMPT]: promptText 
        });
        
        // Open Gemini in a new tab
        window.open(GEMINI_URL, "_blank");
        
        // Show success feedback
        btn.textContent = "✅";
        setTimeout(() => {
          btn.textContent = originalEmoji;
          btn.disabled = false;
        }, 1500);
        
      } catch (error) {
        console.error("Error opening Gemini summarizer:", error);
        
        // Show error feedback
        btn.textContent = "❌";
        setTimeout(() => {
          btn.textContent = originalEmoji;
          btn.disabled = false;
        }, 1500);
      }
    });
    
    return btn;
  }

  function injectSummarizeButtons() {
    injectStyle();
    const thumbnails = getAllThumbnails();
    thumbnails.forEach(thumb => {
      if (thumb.querySelector(`.${BUTTON_CLASS}`)) return;
      const videoUrl = getVideoUrl(thumb);
      const btn = createSummarizeButton(videoUrl);
      thumb.appendChild(btn);
    });
  }

  const observer = new MutationObserver(injectSummarizeButtons);

  function init() {
    injectSummarizeButtons();
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();