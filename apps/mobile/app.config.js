const { expo } = require("./app.json");

const profile =
  process.env.EAS_BUILD_PROFILE || process.env.UPDATE_CHANNEL || "preview";
const allowedProfiles = new Set(["preview", "development", "production"]);

if (!allowedProfiles.has(profile)) {
  throw new Error(`Unsupported EAS update/build profile: ${profile}`);
}

module.exports = {
  ...expo,
  updates: {
    ...expo.updates,
    requestHeaders: {
      "expo-channel-name": profile,
    },
  },
};
