module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-svg|react-native-image-picker|react-native-qrcode-svg|lucide-react-native)/)',
  ],
  moduleNameMapper: {
    '^lucide-react-native$':
      '<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  setupFiles: ['./jest.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/admin/', '<rootDir>/server/', '<rootDir>/backend/', '<rootDir>/website/'],
  modulePathIgnorePatterns: ['<rootDir>/admin/', '<rootDir>/backend/', '<rootDir>/website/'],
};
