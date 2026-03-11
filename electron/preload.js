const { contextBridge, ipcRenderer } = require('electron');

// Безопасный API для взаимодействия с Electron
contextBridge.exposeInMainWorld('electronAPI', {
  // Печать чеков
  printReceipt: (data) => ipcRenderer.invoke('print-receipt', data),

  // Печать Z-отчетов
  printZReport: (data) => ipcRenderer.invoke('print-z-report', data),

  // Диалог сохранения файла
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),

  // Навигация (для меню)
  onNavigateTo: (callback) => {
    ipcRenderer.on('navigate-to', callback);
  },

  // Удаление слушателей
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  },
});



