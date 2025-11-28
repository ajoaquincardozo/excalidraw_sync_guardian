// time.js - Utilidades de tiempo

const TimeUtils = {
  // Calcular minutos desde un timestamp
  minutesSince(timestamp) {
    if (!timestamp) return 0;
    return Math.floor((Date.now() - timestamp) / 60000);
  },

  // Calcular minutos hasta un timestamp
  minutesUntil(timestamp) {
    if (!timestamp) return 0;
    const minutes = Math.floor((timestamp - Date.now()) / 60000);
    return Math.max(0, minutes);
  },

  // Formatear tiempo para display (ej: "5 min", "2 horas")
  formatTime(minutes) {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    }
    return `${hours}h ${remainingMinutes}m`;
  },

  // Verificar si un timestamp ya expiró
  hasExpired(timestamp) {
    if (!timestamp) return true;
    return Date.now() >= timestamp;
  },

  // Obtener timestamp futuro (ahora + minutos)
  getFutureTimestamp(minutes) {
    return Date.now() + (minutes * 60 * 1000);
  },

  // Verificar si han pasado más de X horas desde un timestamp
  isOlderThan(timestamp, hours) {
    if (!timestamp) return true;
    const hoursAgo = Date.now() - (hours * 60 * 60 * 1000);
    return timestamp < hoursAgo;
  }
};
