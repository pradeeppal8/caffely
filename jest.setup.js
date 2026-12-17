/* eslint-env jest */
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
  getString: jest.fn(() => Promise.resolve('')),
}));

// Realtime / call native modules.
jest.mock('react-native-incall-manager', () => ({
  start: jest.fn(),
  stop: jest.fn(),
  setForceSpeakerphoneOn: jest.fn(),
  startRingtone: jest.fn(),
  stopRingtone: jest.fn(),
}));
jest.mock('react-native-webrtc', () => ({
  mediaDevices: { getUserMedia: jest.fn() },
  RTCPeerConnection: jest.fn(),
  RTCSessionDescription: jest.fn(),
  RTCIceCandidate: jest.fn(),
  RTCView: () => null,
  MediaStream: jest.fn(),
}));
jest.mock('socket.io-client', () => {
  const socket = { on: jest.fn(), off: jest.fn(), emit: jest.fn(), connect: jest.fn(), connected: false };
  return { io: jest.fn(() => socket) };
});

// No network in tests: keep the default theme colour.
jest.mock('./src/services/settingsApi', () => ({
  fetchThemeColor: jest.fn(() => Promise.resolve(null)),
  fetchAppColors: jest.fn(() => Promise.resolve(null)),
}));

// Native pickers have no JS fallback in the test environment.
jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(() => Promise.resolve({ didCancel: true })),
  launchImageLibrary: jest.fn(() => Promise.resolve({ didCancel: true })),
}));
jest.mock('@react-native-community/datetimepicker', () => {
  const DateTimePicker = () => null;
  DateTimePicker.DateTimePickerAndroid = { open: jest.fn(), dismiss: jest.fn() };
  return {
    __esModule: true,
    default: DateTimePicker,
    DateTimePickerAndroid: DateTimePicker.DateTimePickerAndroid,
  };
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
