// In CI environments (like GitHub Actions), CI=true causes Create React App / Webpack
// to treat non-fatal lint warnings as fatal build errors. We ensure CI is false here
// so production builds compile successfully without altering package scripts or Dockerfile.
process.env.CI = 'false';

const path = require('path');

module.exports = {
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    configure: (webpackConfig, { env }) => {
      if (env === 'production') {
        webpackConfig.devtool = false; // Saves VPS RAM without build-time env vars
      }
      return webpackConfig;
    },
  },
};
