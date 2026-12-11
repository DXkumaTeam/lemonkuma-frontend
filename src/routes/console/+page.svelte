<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { Alert, AlertDescription, AlertTitle } from '#lib/components/ui/alert';
	import { Badge } from '#lib/components/ui/badge';
	import { Button } from '#lib/components/ui/button';
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle
	} from '#lib/components/ui/card';
	import { Separator } from '#lib/components/ui/separator';
	import { api, ApiError, type AppList, type AppRecord, type ReviewState } from '#lib/api';
	import { CirclePlus, ShieldCheck, TriangleAlert } from '@lucide/svelte';

	let data = $state<AppList | null>(null);
	let error = $state<string | null>(null);
	let notice = $state<string | null>(null);
	let loading = $state(true);

	onMount(async () => {
		notice = new URLSearchParams(window.location.search).get('notice');
		await load();
	});

	async function load() {
		loading = true;
		try {
			data = await api.listApps();
			error = null;
		} catch (problem) {
			error =
				problem instanceof ApiError && problem.status === 401
					? '请先在右上角填入用户 id 或显示名。'
					: problem instanceof Error
						? problem.message
						: String(problem);
		} finally {
			loading = false;
		}
	}

	async function review(app: AppRecord, decision: 'approve' | 'reject') {
		try {
			const result = await api.review(app.id, decision);
			notice = result.notice;
			await load();
		} catch (problem) {
			error = problem instanceof Error ? problem.message : String(problem);
		}
	}

	function badgeVariant(state: ReviewState): 'default' | 'secondary' | 'destructive' {
		return state === 'Approved' ? 'default' : state === 'Pending' ? 'secondary' : 'destructive';
	}
</script>

<svelte:head><title>控制台 · Lemonkuma</title></svelte:head>

<div class="mb-4 flex items-center justify-between">
	<h1 class="text-xl font-semibold">应用控制台</h1>
	<a href={resolve('/console/apps/new')}>
		<Button size="sm"><CirclePlus class="size-4" /> 新建应用</Button>
	</a>
</div>

{#if notice}
	<Alert class="mb-4"><AlertDescription>{notice}</AlertDescription></Alert>
{/if}
{#if error}
	<Alert variant="destructive" class="mb-4">
		<TriangleAlert class="size-4" />
		<AlertTitle>打不开控制台</AlertTitle>
		<AlertDescription>{error}</AlertDescription>
		<Button class="mt-3" size="sm" variant="outline" onclick={load}>重试</Button>
	</Alert>
{/if}

{#if loading}
	<p class="text-sm text-muted-foreground">加载中…</p>
{:else if data}
	<h2 class="mb-2 text-sm font-medium">我的应用</h2>
	{#if data.owned.length === 0}
		<p class="text-sm text-muted-foreground">还没有应用。</p>
	{:else}
		<div class="space-y-2">
			{#each data.owned as app (app.id)}
				<Card>
					<CardContent class="flex flex-wrap items-center justify-between gap-2 pt-4">
						<div>
							<a
								class="font-medium hover:underline"
								href={resolve('/console/apps/[id]', { id: app.id })}
							>
								{app.name}
							</a>
							<p class="text-xs text-muted-foreground"><code>{app.clientId}</code></p>
						</div>
						<div class="flex items-center gap-2">
							<Badge variant={badgeVariant(app.reviewState)}>{app.reviewState}</Badge>
							<Badge variant="outline">{app.deploymentKind}</Badge>
						</div>
					</CardContent>
				</Card>
			{/each}
		</div>
	{/if}

	{#if data.admin}
		<Separator class="my-5" />
		<h2 class="mb-2 flex items-center gap-2 text-sm font-medium">
			<ShieldCheck class="size-4" /> 待审核
		</h2>
		{#if data.pending.length === 0}
			<p class="text-sm text-muted-foreground">没有待审核的应用。</p>
		{:else}
			<div class="space-y-2">
				{#each data.pending as app (app.id)}
					<Card>
						<CardHeader class="pb-2">
							<CardTitle class="text-base">{app.name}</CardTitle>
							<CardDescription>
								{app.scopes.join('、')} · <code>{app.clientId}</code>
							</CardDescription>
						</CardHeader>
						<CardContent class="flex gap-2">
							<Button size="sm" onclick={() => review(app, 'approve')}>通过</Button>
							<Button size="sm" variant="outline" onclick={() => review(app, 'reject')}>
								拒绝
							</Button>
						</CardContent>
					</Card>
				{/each}
			</div>
		{/if}
	{/if}
{/if}
