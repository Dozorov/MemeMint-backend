module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'babel-preset-expo',
        {
          unstable_transformImportMeta: true,
        },
      ],
    ],
    plugins: [
      // Reanimated plugin can be added later if needed for animations
      // 'react-native-reanimated/plugin',
    ],
  };
};
