// overlay.js - Componente del overlay flotante

class SyncOverlay {
  constructor() {
    this.element = null;
    this.isDragging = false;
    this.dragOffset = { x: 0, y: 0 };
    this.position = null;
    this.onSyncClick = null;
    this.onPauseClick = null;
  }

  // Crear el overlay
  create(onSyncClick, onPauseClick) {
    this.onSyncClick = onSyncClick;
    this.onPauseClick = onPauseClick;

    const overlay = document.createElement("div");
    overlay.id = "sync-guardian-overlay";
    overlay.className = "sync-guardian-overlay";
    overlay.innerHTML = `
      <div class="sg-header-controls">
        <button id="sg-config-btn" class="sg-header-btn sg-config-btn" title="Configuración">⚙️</button>
        <button id="sg-close-btn" class="sg-header-btn sg-close-btn" title="Cerrar overlay">✕</button>
      </div>
      <div class="sg-header">
        <span class="sg-icon">🟢</span>
        <span class="sg-status">Saludable</span>
      </div>
      <div class="sg-timer">
        ⏱️ <span id="sg-minutes">0</span> min desde cambio
      </div>
      <div class="sg-actions">
        <button id="sg-sync-btn" class="sg-btn" title="Verificar estado de guardado">🔄 Sync</button>
        <button id="sg-pause-btn" class="sg-btn" title="Pausar alertas temporalmente">⏸️ Pausar</button>
      </div>
    `;

    // Posicionar en esquina superior derecha
    this.loadPosition();
    overlay.style.top = this.position.y + "px";
    overlay.style.left = this.position.x + "px";

    document.body.appendChild(overlay);
    this.element = overlay;

    // Configurar drag & drop
    this.makeDraggable(overlay);

    // Configurar header controls
    this.attachHeaderHandlers(overlay);

    // Event listeners
    overlay.querySelector("#sg-sync-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.onSyncClick) this.onSyncClick();
    });

    overlay.querySelector("#sg-pause-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.onPauseClick) this.onPauseClick();
    });

    return overlay;
  }

  // Configurar botones del header
  attachHeaderHandlers(overlay) {
    // Botón de cerrar
    overlay.querySelector("#sg-close-btn").addEventListener("click", () => {
      this.hide();
    });

    // Botón de configuración
    overlay.querySelector("#sg-config-btn").addEventListener("click", () => {
      this.openSettings();
    });
  }

  // Ocultar el overlay
  hide() {
    if (this.element) {
      this.element.style.display = "none";
      chrome.storage.local.set({ overlayHidden: true });
    }
  }

  // Mostrar el overlay
  show() {
    if (this.element) {
      this.element.style.display = "block";
      chrome.storage.local.set({ overlayHidden: false });
    }
  }

  // Abrir configuración
  openSettings() {
    // Enviar mensaje a la extensión para abrir el popup
    chrome.runtime.sendMessage({ action: "openSettings" });
  }

  // Actualizar el overlay con nuevo estado
  update(stateInfo, minutesSinceChange, pauseMinutesRemaining = null) {
    if (!this.element) return;

    const icon = this.element.querySelector(".sg-icon");
    const status = this.element.querySelector(".sg-status");
    const timerContainer = this.element.querySelector(".sg-timer");
    const pauseBtn = this.element.querySelector("#sg-pause-btn");

    icon.textContent = stateInfo.icon;
    status.textContent = stateInfo.text;

    // Actualizar timer y botón de pausa
    if (stateInfo.state === "PAUSED" && pauseMinutesRemaining !== null) {
      timerContainer.innerHTML = `⏸️ Pausado (${TimeUtils.formatTime(pauseMinutesRemaining)} restantes)`;
      if (pauseBtn) {
        pauseBtn.textContent = "▶️ Reanudar";
        pauseBtn.title = "Reanudar alertas";
      }
    } else {
      timerContainer.innerHTML = `⏱️ <span id="sg-minutes">${minutesSinceChange}</span> min desde cambio`;
      if (pauseBtn) {
        pauseBtn.textContent = "⏸️ Pausar";
        pauseBtn.title = "Pausar alertas temporalmente";
      }
    }

    // Actualizar color del borde
    this.element.style.borderColor = stateInfo.color;

    // Agregar/remover animación
    if (stateInfo.shouldAnimate) {
      this.element.classList.add("pulse-animation");
    } else {
      this.element.classList.remove("pulse-animation");
    }

    // Cambiar opacidad según estado
    if (stateInfo.state === "HEALTHY") {
      this.element.style.opacity = "0.85";
    } else {
      this.element.style.opacity = "1";
    }
  }

  // Hacer el overlay draggable
  makeDraggable(element) {
    // Hacer todo el overlay draggable por defecto
    element.style.cursor = "move";
    element.style.position = "fixed";

    const onMouseDown = (e) => {
      // No hacer draggable si se hace click en botones o controles interactivos
      if (
        e.target.tagName === "BUTTON" ||
        e.target.closest("button") ||
        e.target.closest(".sg-header-controls")
      ) {
        return;
      }

      this.isDragging = true;
      const rect = element.getBoundingClientRect();
      this.dragOffset = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
      element.style.cursor = "grabbing";
      element.style.userSelect = "none";
      e.preventDefault();
      e.stopPropagation();
    };

    const onMouseMove = (e) => {
      if (!this.isDragging) return;

      e.preventDefault();
      e.stopPropagation();

      let newX = e.clientX - this.dragOffset.x;
      let newY = e.clientY - this.dragOffset.y;

      // Limitar a los bordes de la ventana
      const maxX = window.innerWidth - element.offsetWidth;
      const maxY = window.innerHeight - element.offsetHeight;

      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));

      // Usar transform para movimiento más fluido
      element.style.left = newX + "px";
      element.style.top = newY + "px";
    };

    const onMouseUp = () => {
      if (this.isDragging) {
        this.isDragging = false;
        element.style.cursor = "move";
        element.style.userSelect = "";
        this.savePosition();
      }
    };

    element.addEventListener("mousedown", onMouseDown);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);

    // Cleanup cuando se destruye
    this._cleanupDrag = () => {
      element.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }

  // Guardar posición en localStorage
  savePosition() {
    if (!this.element) return;
    const rect = this.element.getBoundingClientRect();
    const position = {
      x: rect.left,
      y: rect.top,
    };
    localStorage.setItem("sg-overlay-position", JSON.stringify(position));
  }

  // Cargar posición desde localStorage
  loadPosition() {
    const stored = localStorage.getItem("sg-overlay-position");
    if (stored) {
      try {
        this.position = JSON.parse(stored);
      } catch (e) {
        this.position = this.getDefaultPosition();
      }
    } else {
      this.position = this.getDefaultPosition();
    }
  }

  // Posición por defecto (esquina superior derecha)
  getDefaultPosition() {
    return {
      x: window.innerWidth - 270,
      y: 20,
    };
  }

  // Mostrar feedback temporal
  showFeedback(message, type = "info") {
    const colors = {
      success: "#6CC24A",
      warning: "#FF9800",
      error: "#F44336",
      info: "#2196F3",
    };

    const feedback = document.createElement("div");
    feedback.className = "sg-sync-feedback";
    feedback.textContent = message;
    feedback.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: ${colors[type]};
      color: white;
      padding: 16px 32px;
      border-radius: 8px;
      font-family: "Virgil", "Cascadia", sans-serif;
      font-weight: 600;
      font-size: 16px;
      z-index: 1000001;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      animation: sg-fade-in 0.3s ease;
    `;

    document.body.appendChild(feedback);
    setTimeout(() => {
      feedback.style.animation = "sg-fade-out 0.3s ease";
      setTimeout(() => feedback.remove(), 300);
    }, 2000);
  }

  // Destruir overlay
  destroy() {
    if (this.element) {
      this.element.remove();
      this.element = null;
    }
  }
}
