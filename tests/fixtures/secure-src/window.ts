// Security fixture: intentionally uses the approved baseline.
const secureWindow = {
  webPreferences: {
    nodeIntegration: false,
    contextIsolation: true,
    sandbox: true,
    webSecurity: true,
    allowRunningInsecureContent: false,
    webviewTag: false
  }
};
export { secureWindow };
