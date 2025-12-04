// background.js - Service worker de la extensión

// Escuchar instalación de la extensión
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log("🛡️ Sync Guardian instalado/actualizado");

  if (details.reason === "install") {
    // Primera instalación - configurar valores por defecto
    await chrome.storage.sync.set({
      thresholds: {
        precaution: 15,
        anxiety: 30,
        critical: 45,
      },
      pauseDuration: 60,
      alerts: {
        showFirstOpen: true,
        animations: true,
        sound: false,
      },
    });

    console.log("✓ Configuración inicial guardada");

    // Abrir página de bienvenida (opcional)
    // chrome.tabs.create({
    //   url: 'https://excalidraw.com'
    // });
  } else if (details.reason === "update") {
    console.log(
      `Actualizado de versión ${details.previousVersion} a ${chrome.runtime.getManifest().version}`,
    );
  }
});

// Escuchar mensajes de los content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Mensaje recibido:", message);

  // Manejar acciones especiales
  if (message.action === "openSettings") {
    // Abrir el popup de configuración
    chrome.action.openPopup();
    sendResponse({ success: true });
    return;
  }

  // Manejar mensajes por tipo
  switch (message.type) {
    case "CRITICAL_STATE":
      // Opcional: mostrar notificación del sistema
      if (message.showNotification) {
        showSystemNotification(message.minutes);
      }
      sendResponse({ success: true });
      break;

    case "SAVE_DETECTED":
      console.log("✓ Guardado detectado desde tab:", sender.tab?.id);
      sendResponse({ success: true });
      break;

    case "GET_CONFIG":
      // Proveer configuración al content script
      chrome.storage.sync
        .get(["thresholds", "pauseDuration", "alerts"])
        .then((config) => sendResponse({ config }));
      return true; // Mantener el canal abierto para respuesta asíncrona

    default:
      sendResponse({ error: "Unknown message type" });
  }
});

// Listener para mostrar/ocultar el overlay desde el icono de extensión
chrome.action.onClicked.addListener((tab) => {
  // Enviar mensaje al content script para mostrar el overlay
  chrome.tabs.sendMessage(tab.id, { action: "toggleOverlay" });
});

// Mostrar notificación del sistema (opcional)
function showSystemNotification(minutes) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon128.png"),
    title: "Excalidraw Sync Guardian",
    message: `Tienes cambios sin guardar hace ${minutes} minutos. Considera guardar antes de cambiar de máquina.`,
    priority: 2,
  });
}

// Escuchar cambios en el storage
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync") {
    console.log("Configuración actualizada:", changes);
  }
});

// Mantener el service worker activo (workaround para MV3)
chrome.runtime.onStartup.addListener(() => {
  console.log("🛡️ Sync Guardian iniciado");
});

// Logging para debugging
console.log("🛡️ Background service worker cargado");
