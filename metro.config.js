const {
    getSentryExpoConfig
  } = require("@sentry/react-native/metro");
  const config = getSentryExpoConfig(__dirname);
  
  config.transformer.babelTransformerPath = require.resolve(
    "react-native-svg-transformer"
  );
  config.resolver.assetExts = config.resolver.assetExts.filter(
    (e) => e !== "svg"
  );
  config.resolver.sourceExts.push("svg");
  
  // Disable package exports globally to fix withConfig and import.meta issues
  config.resolver.unstable_enablePackageExports = false;
  
  // Additional resolver options to handle problematic packages
  config.resolver.platforms = ['ios', 'android', 'native', 'web'];

  const resolveRequestWithPackageExports = (context, moduleName, platform) => {
    // Package exports in `isows` (a `viem`) dependency are incompatible, so they need to be disabled
    if (moduleName === "isows") {
      const ctx = {
        ...context,
        unstable_enablePackageExports: false,
      };
      return ctx.resolveRequest(ctx, moduleName, platform);
    }
  
    // Package exports in `zustand@4` are incompatible, so they need to be disabled
    if (moduleName.startsWith("zustand")) {
      const ctx = {
        ...context,
        unstable_enablePackageExports: false,
      };
      return ctx.resolveRequest(ctx, moduleName, platform);
    }
  
    // Package exports in `jose` are incompatible, so the browser version is used
    if (moduleName === "jose") {
      const ctx = {
        ...context,
        unstable_conditionNames: ["browser"],
      };
      return ctx.resolveRequest(ctx, moduleName, platform);
    }

    // Disable package exports for WalletConnect and related packages to fix withConfig error
    if (moduleName.startsWith('@walletconnect/') || 
        moduleName.startsWith('@walletconnect/ethereum-provider') ||
        moduleName.startsWith('valtio') ||
        moduleName.startsWith('@privy-io/')) {
      const ctx = {
        ...context,
        unstable_enablePackageExports: false,
      };
      return ctx.resolveRequest(ctx, moduleName, platform);
    }
  
    return context.resolveRequest(context, moduleName, platform);
  };
  
  config.resolver.resolveRequest = resolveRequestWithPackageExports;
  
  module.exports = config;