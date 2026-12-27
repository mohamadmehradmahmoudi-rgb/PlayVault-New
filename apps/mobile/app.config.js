const { expo } = require("./app.json");

const profile = process.env.EAS_BUILD_PROFILE || "production";
const channel =
  profile === "preview"
    ? "preview"
    : profile === "development"
      ? "development"
      : "production";

module.exports = {
  ...expo,
  updates: {
    ...expo.updates,
    requestHeaders: {
      "expo-channel-name": channel,
    },
  },
};
