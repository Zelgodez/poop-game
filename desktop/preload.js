// What the game is allowed to ask the desktop app for. dist/platform.mjs is the other half of this.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ButtHost', {
  kind: 'desktop',
  load: key => ipcRenderer.invoke('load', key),
  save: (key, text) => ipcRenderer.invoke('save', key, text),
  fullscreen: () => ipcRenderer.invoke('fullscreen'),
  quit: () => ipcRenderer.invoke('quit'),
});
