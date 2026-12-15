const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const escape = p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Ignore a folder at the project root (and everything inside it). */
const rootDir = name => new RegExp(`^${escape(path.resolve(__dirname, name))}[\\\\/].*`);

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // The web admin panel and the Node server are separate projects â€” keep Metro out of them.
    blockList: [rootDir('admin'), rootDir('server'), rootDir('backend'), rootDir('website')],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
