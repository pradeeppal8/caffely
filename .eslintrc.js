module.exports = {
  root: true,
  extends: '@react-native',
  // Node.js realtime server has its own runtime; not part of the app bundle.
  ignorePatterns: ['server/'],
};
