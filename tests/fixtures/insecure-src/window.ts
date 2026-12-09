// Security fixture: intentionally unsafe; the audit must reject it.
const unsafeWindow = {
  webPreferences: {
    nodeIntegration: true,
    contextIsolation: false,
    sandbox: false,
    webSecurity: false
  }
};
export { unsafeWindow };
