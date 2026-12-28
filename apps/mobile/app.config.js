const { expo } = require("./app.json");

const profile =
  process.env.EAS_BUILD_PROFILE || process.env.UPDATE_CHANNEL || "preview";
const allowedProfiles = new Set(["preview", "development", "production"]);

if (!allowedProfiles.has(profile)) {
  throw new Error(`Unsupported EAS update/build profile: ${profile}`);
}

const isProduction = profile === "production";
const appSuffix = isProduction ? "" : ".preview";

module.exports = {
  ...expo,
  name: isProduction ? expo.name : `${expo.name} Preview`,
  android: {
    ...expo.android,
    package: `${expo.android.package}${appSuffix}`,
  },
  ios: {
    ...expo.ios,
    bundleIdentifier: `${expo.ios.bundleIdentifier}${appSuffix}`,
  },
  updates: {
    ...expo.updates,
    requestHeaders: {
      "expo-channel-name": profile,
    },
  },
};
