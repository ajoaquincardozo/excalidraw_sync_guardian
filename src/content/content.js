// content.js - Script principal orquestador

(async function () {
  "use strict";

  console.log("🛡️ Excalidraw Sync Guardian - Iniciando...");

  // Esperar a que Excalidraw cargue completamente
  await waitForExcalidraw();

  console.log("✓ Excalidraw detectado, inicializando extensión...");

  // Cargar configuración inicial
  const config = await StorageManager.loadConfig();

  // Inicializar componentes principales
  const detector = new ChangeDetector();
  const stateMachine = new SyncStateMachine(config);
  const uiManager = new UIManager(stateMachine, detector);

  // Inicializar UI
  await uiManager.initialize();

  // Verificar si el overlay estaba oculto
  const { overlayHidden } = await chrome.storage.local.get(["overlayHidden"]);
  if (overlayHidden) {
    uiManager.overlay.hide();
  }

  // Listener para toggleOverlay desde background
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "toggleOverlay") {
      chrome.storage.local.get(["overlayHidden"]).then(({ overlayHidden }) => {
        if (overlayHidden) {
          uiManager.overlay.show();
        } else {
          uiManager.overlay.hide();
        }
        sendResponse({ success: true });
      });
      return true; // Mantener canal abierto para respuesta asíncrona
    }
  });

  // Iniciar monitoreo de cambios
  detector.startMonitoring((event) => {
    if (event === "saved") {
      console.log("✓ Guardado detectado");
      uiManager.overlay.showFeedback("✓ Guardado exitoso", "success");
    } else if (event === "changed") {
      console.log("⚠️ Cambios sin guardar detectados");
    }
  });

  console.log("✓ Sync Guardian activo");

  // Cleanup al cerrar/recargar
  window.addEventListener("beforeunload", () => {
    detector.stopMonitoring();
    uiManager.destroy();
  });

  // Función helper: Esperar a que Excalidraw cargue
  async function waitForExcalidraw() {
    return new Promise((resolve) => {
      // Selectores que indican que Excalidraw ha cargado
      const selectors = [
        ".excalidraw",
        '[data-testid="canvas"]',
        ".App-menu",
        "canvas.excalidraw__canvas",
      ];

      const checkExcalidraw = () => {
        for (const selector of selectors) {
          if (document.querySelector(selector)) {
            return true;
          }
        }
        return false;
      };

      // Verificar inmediatamente
      if (checkExcalidraw()) {
        resolve();
        return;
      }

      // Si no está listo, verificar cada 500ms
      const interval = setInterval(() => {
        if (checkExcalidraw()) {
          clearInterval(interval);
          resolve();
        }
      }, 500);

      // Timeout de seguridad (30 segundos)
      setTimeout(() => {
        clearInterval(interval);
        console.warn(
          "Timeout esperando Excalidraw, iniciando de todas formas...",
        );
        resolve();
      }, 30000);
    });
  }

  // Exponer API global para debugging (solo en desarrollo)
  if (typeof window !== "undefined") {
    window.__SYNC_GUARDIAN__ = {
      version: "1.0.0",
      detector,
      stateMachine,
      uiManager,
      async getState() {
        return await StorageManager.getLocalState();
      },
      async getConfig() {
        return await StorageManager.loadConfig();
      },
      async resetState() {
        await StorageManager.saveLocalState({
          lastSaveTimestamp: Date.now(),
          hasUnsavedChanges: false,
          isPaused: false,
          pauseUntil: null,
        });
        console.log("Estado reseteado");
      },
      async forceModal() {
        uiManager.modal.show(999);
      },
    };
    console.log("API de debug disponible en window.__SYNC_GUARDIAN__");
  }
})();
