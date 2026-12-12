import { defineConfig, devices } from '@playwright/test';

const backend = process.env.E2E_BACKEND ?? 'http://localhost:8181';

export default defineConfig({
	testDir: 'e2e',
	fullyParallel: false,
	workers: 1,
	timeout: 45_000,
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'retain-on-failure'
	},
	projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
	webServer: [
		{
			command: 'node scripts/e2e-backend.mjs',
			url: `${backend}/openapi.json`,
			reuseExistingServer: true,
			timeout: 180_000
		},
		{
			command: 'npm run dev -- --port 5173 --strictPort --bypass-lock',
			url: 'http://localhost:5173',
			reuseExistingServer: true,
			timeout: 60_000,
			env: { API_ORIGIN: backend }
		}
	]
});
