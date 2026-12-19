const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("windowAction", (name) =>
  ipcRenderer.send("window", name),
);
contextBridge.exposeInMainWorld("bankFiles", {
  read: () => ipcRenderer.invoke("bank:read"),
  write: (text) => ipcRenderer.invoke("bank:write", text),
});
