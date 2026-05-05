// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

const upstreamResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === './picker' &&
    context.originModulePath &&
    context.originModulePath.replace(/\\/g, '/').includes(
      '@react-native-community/datetimepicker/src/'
    )
  ) {
    const dir = path.dirname(context.originModulePath);
    const byPlatform =
      platform === 'android'
        ? 'picker.android.js'
        : platform === 'ios'
          ? 'picker.ios.js'
          : platform === 'windows'
            ? 'picker.windows.js'
            : null;
    if (byPlatform) {
      return {
        type: 'sourceFile',
        filePath: path.join(dir, byPlatform),
      };
    }
  }

  if (upstreamResolveRequest) {
    return upstreamResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
