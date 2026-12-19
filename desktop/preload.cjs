const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("windowAction", (name) =>
  ipcRenderer.send("window", name),
);
