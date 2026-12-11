import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

// Optional .env for local values (API_ORIGIN, KUMA_USER, BASE_PATH).
try {
	process.loadEnvFile('.env');
} catch {
	// No .env: defaults apply.
}

const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:8080';
const base = process.env.BASE_PATH ?? '';

/** Injects the placeholder login header in dev; production gets it from the proxy. */
function kumaUserHeader(proxy: {
	on: (
		event: 'proxyReq',
		handler: (request: { setHeader: (name: string, value: string) => void }) => void
	) => void;
}) {
	if (!process.env.KUMA_USER) {
		return;
	}
	proxy.on('proxyReq', (request) => request.setHeader('X-Kuma-User', process.env.KUMA_USER!));
}

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Pure static SPA: one index.html fallback, every route resolves client-side.
			adapter: adapter({ fallback: 'index.html' }),
			paths: { base: base as '' | `/${string}` }
		})
	],
	server: {
		proxy: {
			'/api': { target: apiOrigin, changeOrigin: true, configure: kumaUserHeader },
			'/oauth': { target: apiOrigin, changeOrigin: true, configure: kumaUserHeader }
		}
	},
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
