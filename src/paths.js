// Où vivent les fichiers de Cube Hub.
const os = require('os');
const path = require('path');

const baseDir = process.env.CUBE_WIDGET_DIR || path.join(os.homedir(), '.cube-widget');

module.exports = {
  baseDir,
  sessionsDir: path.join(baseDir, 'sessions'),
  binDir: path.join(baseDir, 'bin'),
  hookExe: path.join(baseDir, 'bin', 'cube-hook.exe'),
  soundsDir: path.join(baseDir, 'Sons'),
  // PRO : ses propres réglages et son journal, pour vivre à côté de Cube Hub V2.
  // (Le suivi des sessions Claude Code, lui, est partagé : même hook global, mêmes sessions.)
  stateFile: path.join(baseDir, 'windows-hub-pro.json'),
  teamConfig: path.join(baseDir, 'equipe-pro.json'),
  teamLogDir: path.join(baseDir, 'equipe-pro'),
  teamMcp: path.join(baseDir, 'bin', 'cube-pro-mcp.js'),
  teamHook: path.join(baseDir, 'bin', 'cube-pro-hook.js'),
  claudeSettings: path.join(os.homedir(), '.claude', 'settings.json'),
};
