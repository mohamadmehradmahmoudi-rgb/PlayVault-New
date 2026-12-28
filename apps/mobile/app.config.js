const { expo } = require("./app.json");

const profile = process.env.EAS_BUILD_PROFILE || "preview";
const isPreview = profile === "preview";
const channel =
  profile === "preview"
    ? "preview"
    : profile === "development"
      ? "development"
      : "production";

// Preview uses a separate application ID so it can be installed beside
// the stable PlayVault app without replacing it.
module.exports = {
  ...expo,
  name: isPreview ? "PlayVault Preview" : expo.name,
  android: {
    ...expo.android,
    package: isPreview ? "com.playvault.mobile.preview" : expo.android.package,
  },
  ios: {
    ...expo.ios,
    bundleIdentifier: isPreview
      ? "com.playvault.mobile.preview"
      : expo.ios.bundleIdentifier,
  },
  updates: {
    ...expo.updates,
    requestHeaders: {
      "expo-channel-name": channel,
    },
  },
};
