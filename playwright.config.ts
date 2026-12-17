export default {
  testDir: "./browser",
  use: {
    baseURL: "http://localhost:5184",
    launchOptions: {
      executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
    },
  },
  webServer: {
    command: process.env.PROD
      ? "node_modules/.bin/vite preview --bypass-lock --port 5184 --strictPort"
      : "npm run dev -- --port 5184 --strictPort --bypass-lock",
    url: "http://localhost:5184",
    reuseExistingServer: false,
  },
};
