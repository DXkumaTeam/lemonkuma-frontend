<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { Alert, AlertDescription, AlertTitle } from '#lib/components/ui/alert';
	import { Button } from '#lib/components/ui/button';
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle
	} from '#lib/components/ui/card';
	import { Separator } from '#lib/components/ui/separator';
	import AppForm from '#lib/components/app-form.svelte';
	import { api, type AppInput, type AppRecord, type DeploymentKind } from '#lib/api';
	import { KeyRound, Trash2, TriangleAlert } from '@lucide/svelte';

	let { appId = null }: { appId?: string | null } = $props();

	let app = $state<AppRecord | null>(null);
	let scopes = $state<string[]>([]);
	let kinds = $state<DeploymentKind[]>([]);
	let secret = $state<string | null>(null);
	let notice = $state<string | null>(null);
	let error = $state<string | null>(null);
	let busy = $state(false);
	let loading = $state(true);

	onMount(async () => {
		const carried = (page.state ?? {}) as { secret?: string; notice?: string };
		secret = carried?.secret ?? null;
		notice = carried?.notice ?? new URLSearchParams(window.location.search).get('notice');
		try {
			const data = await api.newApp();
			scopes = data.scopes;
			kinds = data.deploymentKinds;
			if (appId) {
				app = await api.getApp(appId);
			}
		} catch (problem) {
			error = problem instanceof Error ? problem.message : String(problem);
		} finally {
			loading = false;
		}
	});

	async function submit(input: AppInput) {
		busy = true;
		error = null;
		try {
			const saved = appId ? await api.updateApp(appId, input) : await api.createApp(input);
			app = saved;
			secret = saved.secret;
			notice = saved.notice;
			if (!appId) {
				await goto(resolve('/console/apps/[id]', { id: saved.id }), {
					replaceState: true,
					state: { secret: saved.secret, notice: saved.notice }
				});
			}
		} catch (problem) {
			error = problem instanceof Error ? problem.message : String(problem);
		} finally {
			busy = false;
		}
	}

	async function rotate() {
		if (!app) {
			return;
		}
		busy = true;
		try {
			const result = await api.rotateSecret(app.id);
			secret = result.secret;
			notice = result.notice;
		} catch (problem) {
			error = problem instanceof Error ? problem.message : String(problem);
		} finally {
			busy = false;
		}
	}

	async function remove() {
		if (!app || !confirm('删除应用并撤销其全部授权？')) {
			return;
		}
		busy = true;
		try {
			const result = await api.deleteApp(app.id);
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			await goto(`${resolve('/console')}?notice=${encodeURIComponent(result.notice)}`);
		} catch (problem) {
			error = problem instanceof Error ? problem.message : String(problem);
			busy = false;
		}
	}
</script>

{#if loading}
	<p class="text-sm text-muted-foreground">加载中…</p>
{:else if error && !app && !kinds.length}
	<Alert variant="destructive">
		<TriangleAlert class="size-4" />
		<AlertDescription>{error}</AlertDescription>
	</Alert>
{:else}
	<Card>
		<CardHeader>
			<CardTitle>{appId ? '编辑应用' : '新建应用'}</CardTitle>
			{#if app}
				<CardDescription><code>{app.clientId}</code> · {app.reviewState}</CardDescription>
			{/if}
		</CardHeader>
		<CardContent class="space-y-4">
			{#if notice}
				<Alert><AlertDescription>{notice}</AlertDescription></Alert>
			{/if}
			{#if secret}
				<Alert>
					<KeyRound class="size-4" />
					<AlertTitle>client_secret（只显示这一次）</AlertTitle>
					<AlertDescription>
						<code class="break-all" data-testid="app-secret">{secret}</code>
					</AlertDescription>
				</Alert>
			{/if}
			{#if error}
				<Alert variant="destructive">
					<TriangleAlert class="size-4" />
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			{/if}

			<AppForm {scopes} {kinds} {busy} initial={app} onsubmit={submit} />

			{#if app}
				<Separator />
				<div class="flex flex-wrap gap-2">
					{#if app.deploymentKind === 'Confidential'}
						<Button variant="outline" disabled={busy} onclick={rotate}>重建 client_secret</Button>
					{/if}
					<Button variant="outline" disabled={busy} onclick={remove}>
						<Trash2 class="size-4" /> 删除应用
					</Button>
				</div>
			{/if}
		</CardContent>
	</Card>
{/if}
