module.exports = {
  root: true,
  extends: '@react-native',
  // Node.js realtime server has its own runtime; not part of the app bundle.
  // The web admin panel (admin/) is a separate Vite + React project.
  ignorePatterns: ['server/', 'admin/', 'backend/', 'website/'],
};
