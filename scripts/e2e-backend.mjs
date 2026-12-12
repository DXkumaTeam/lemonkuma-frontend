// Prepares a disposable Postgres database and a backend instance for E2E runs.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { Client } from 'pg';

const port = process.env.E2E_BACKEND_PORT ?? '8181';
const database = process.env.E2E_DATABASE ?? 'lemonkuma_e2e';
const backendDir =
	process.env.LEMONKUMA_DIR ??
	path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../lemonkuma');

const pg = {
	host: process.env.PGHOST ?? 'localhost',
	user: process.env.PGUSER ?? 'postgres',
	password: process.env.PGPASSWORD ?? 'postgres'
};

const users = [
	['11111111-1111-4111-8111-111111111111', 'e2e-owner'],
	['22222222-2222-4222-8222-222222222222', 'e2e-admin'],
	['33333333-3333-4333-8333-333333333333', 'e2e-user'],
	['44444444-4444-4444-8444-444444444444', 'e2e-device'],
	['55555555-5555-4555-8555-555555555555', 'e2e-stranger']
];

async function prepare() {
	const admin = new Client({ ...pg, database: 'postgres' });
	await admin.connect();
	await admin.query(`DROP DATABASE IF EXISTS "${database}" WITH (FORCE)`);
	await admin.query(`CREATE DATABASE "${database}"`);
	await admin.end();
}

/** @param {string} url @param {number} [attempts] */
async function waitFor(url, attempts = 120) {
	for (let i = 0; i < attempts; i++) {
		try {
			const response = await fetch(url);
			if (response.ok) {
				return;
			}
		} catch {
			// Not up yet.
		}
		await new Promise((resolve) => setTimeout(resolve, 1000));
	}
	throw new Error(`Backend did not become ready at ${url}`);
}

await prepare();

const child = spawn('dotnet', ['run', '--project', 'src', '--urls', `http://localhost:${port}`], {
	cwd: backendDir,
	stdio: 'inherit',
	shell: process.platform === 'win32',
	env: {
		...process.env,
		ASPNETCORE_ENVIRONMENT: 'Development',
		ConnectionStrings__Postgres: `Host=${pg.host};Database=${database};Username=${pg.user};Password=${pg.password}`,
		Database__MigrateOnStart: 'true',
		OAuth__Issuer: `http://localhost:${port}`,
		OAuth__AdminUsers__0: 'e2e-admin'
	}
});

function stop() {
	child.kill();
}

process.on('SIGINT', stop);
process.on('SIGTERM', stop);

await waitFor(`http://localhost:${port}/openapi.json`);

const seeder = new Client({ ...pg, database });
await seeder.connect();
for (const [id, name] of users) {
	await seeder.query(
		'INSERT INTO "Users" ("Id", "DisplayName", "CreatedAt") VALUES ($1, $2, now())',
		[id, name]
	);
}
await seeder.end();

console.log(`E2E backend ready on http://localhost:${port} (db ${database})`);
