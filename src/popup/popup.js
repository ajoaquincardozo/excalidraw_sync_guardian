// popup.js - Lógica del popup de configuración

document.addEventListener("DOMContentLoaded", async () => {
  // Cargar configuración actual
  await loadCurrentConfig();

  // Event listeners
  document.getElementById("pause-duration").addEventListener("change", (e) => {
    const customRow = document.getElementById("custom-pause-row");
    customRow.style.display = e.target.value === "custom" ? "flex" : "none";
  });

  document.getElementById("save-config").addEventListener("click", saveConfig);
  document
    .getElementById("reset-config")
    .addEventListener("click", resetConfig);
  document
    .getElementById("toggle-overlay")
    .addEventListener("click", toggleOverlay);

  // Validación en tiempo real
  const numberInputs = document.querySelectorAll('input[type="number"]');
  numberInputs.forEach((input) => {
    input.addEventListener("input", (e) => {
      const min = parseInt(e.target.min);
      const max = parseInt(e.target.max);
      const value = parseInt(e.target.value);

      if (value < min) e.target.value = min;
      if (value > max) e.target.value = max;
    });
  });
});

// Cargar configuración actual
async function loadCurrentConfig() {
  try {
    const config = await chrome.storage.sync.get([
      "thresholds",
      "pauseDuration",
      "alerts",
    ]);

    // Cargar thresholds
    document.getElementById("threshold-precaution").value =
      config.thresholds?.precaution || 15;
    document.getElementById("threshold-anxiety").value =
      config.thresholds?.anxiety || 30;
    document.getElementById("threshold-critical").value =
      config.thresholds?.critical || 45;

    // Cargar pause duration
    const pauseDuration = config.pauseDuration || 60;
    const select = document.getElementById("pause-duration");
    if ([30, 60, 120].includes(pauseDuration)) {
      select.value = pauseDuration;
    } else {
      select.value = "custom";
      document.getElementById("custom-pause-row").style.display = "flex";
      document.getElementById("custom-pause").value = pauseDuration;
    }

    // Cargar alerts
    document.getElementById("alert-first-open").checked =
      config.alerts?.showFirstOpen ?? true;
    document.getElementById("alert-animations").checked =
      config.alerts?.animations ?? true;
    document.getElementById("alert-sound").checked =
      config.alerts?.sound ?? false;
  } catch (error) {
    console.error("Error loading config:", error);
    showStatus("Error al cargar configuración", "error");
  }
}

// Guardar configuración
async function saveConfig() {
  try {
    // Obtener valores de thresholds
    const precaution = parseInt(
      document.getElementById("threshold-precaution").value,
    );
    const anxiety = parseInt(
      document.getElementById("threshold-anxiety").value,
    );
    const critical = parseInt(
      document.getElementById("threshold-critical").value,
    );

    // Validar que los thresholds estén en orden creciente
    if (precaution >= anxiety || anxiety >= critical) {
      showStatus("Los intervalos deben ser crecientes", "error");
      return;
    }

    const thresholds = {
      precaution,
      anxiety,
      critical,
    };

    // Obtener pause duration
    let pauseDuration;
    const pauseSelect = document.getElementById("pause-duration").value;
    if (pauseSelect === "custom") {
      pauseDuration = parseInt(document.getElementById("custom-pause").value);
    } else {
      pauseDuration = parseInt(pauseSelect);
    }

    // Obtener alerts
    const alerts = {
      showFirstOpen: document.getElementById("alert-first-open").checked,
      animations: document.getElementById("alert-animations").checked,
      sound: document.getElementById("alert-sound").checked,
    };

    // Guardar en chrome.storage.sync
    await chrome.storage.sync.set({
      thresholds,
      pauseDuration,
      alerts,
    });
  } catch (error) {
    console.error("Error saving config:", error);
    showStatus("Error al guardar configuración", "error");
  }
}

// Restablecer a valores por defecto
async function resetConfig() {
  try {
    const defaults = {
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
    };

    await chrome.storage.sync.set(defaults);
    await loadCurrentConfig();
  } catch (error) {
    console.error("Error resetting config:", error);
    showStatus("Error al restablecer configuración", "error");
  }
}

// Toggle overlay visibility
async function toggleOverlay() {
  try {
    // Obtener todas las pestañas de Excalidraw
    const tabs = await chrome.tabs.query({ url: "https://excalidraw.com/*" });

    if (tabs.length === 0) {
      showStatus("No hay pestañas de Excalidraw abiertas", "error");
      return;
    }

    // Enviar mensaje a cada pestaña
    for (const tab of tabs) {
      try {
        await chrome.tabs.sendMessage(tab.id, { action: "toggleOverlay" });
      } catch (error) {
        console.error(`Error enviando mensaje a tab ${tab.id}:`, error);
      }
    }
  } catch (error) {
    console.error("Error toggling overlay:", error);
    showStatus("Error al actualizar overlay", "error");
  }
}

// Mostrar mensaje de estado
function showStatus(message, type = "success") {
  const statusDiv = document.getElementById("save-status");
  statusDiv.textContent = message;
  statusDiv.className = `save-status show ${type}`;

  setTimeout(() => {
    statusDiv.classList.remove("show");
  }, 3000);
}
