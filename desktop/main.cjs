const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
app.setName("Lévy Flight Visualizer");
app.whenReady().then(() => {
  app.dock?.setIcon(path.join(__dirname, "../assets/icon.png"));
  const win = new BrowserWindow({
    width: 1200,
    height: 850,
    minWidth: 780,
    minHeight: 530,
    frame: false,
    backgroundColor: "#c0c0c0",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (e) => e.preventDefault());
  ipcMain.on("window", (event, action) => {
    if (event.sender !== win.webContents) return;
    if (action === "Close") win.close();
    if (action === "Minimize") win.minimize();
    if (action === "Maximize")
      win.isMaximized() ? win.unmaximize() : win.maximize();
  });
  win.loadFile(path.join(__dirname, "../dist/index.html"));
});
app.on("window-all-closed", () => app.quit());
