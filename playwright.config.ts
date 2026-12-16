
import { defineConfig } from '@playwright/test';

const productionPreview = process.env.TRIGON_PREVIEW === '1';
const port = productionPreview ? 4173 : 5173;
const baseURL = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './tests/browser',
  workers: 2,
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: process.env.TRIGON_CHROME ? { executablePath: process.env.TRIGON_CHROME } : {},
  },
  webServer: {
    command: 'npm run ' + (productionPreview ? 'preview' : 'dev') + ' -- --port ' + port + ' --strictPort',
    url: baseURL,
    reuseExistingServer: true,
  },
});
