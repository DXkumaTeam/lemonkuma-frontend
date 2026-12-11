<script lang="ts">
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
	import { Checkbox } from '#lib/components/ui/checkbox';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import { Separator } from '#lib/components/ui/separator';
	import { Skeleton } from '#lib/components/ui/skeleton';
	import { api, ApiError, type ConsentDecision, type ConsentDescription } from '#lib/api';
	import { scopeDescription, scopeLabel } from '#lib/scopes';
	import { TriangleAlert } from '@lucide/svelte';

	const presets = [
		{ key: 'readonly', label: '只读成绩的 bot', scopes: ['profile.read', 'records.read'] },
		{
			key: 'sync',
			label: '需要同步的工具',
			scopes: ['profile.read', 'records.read', 'sync.trigger']
		},
		{
			key: 'full',
			label: '完全访问',
			scopes: ['profile.read', 'records.read', 'records.write', 'sync.trigger']
		}
	];

	let query = new URLSearchParams();
	let description = $state<ConsentDescription | null>(null);
	let granted = $state<string[]>([]);
	let externalId = $state('');
	let bindingLabel = $state('');
	let error = $state<string | null>(null);
	let submitting = $state(false);

	onMount(() => {
		query = new URLSearchParams(window.location.search);
		void load();
	});

	async function load() {
		error = null;
		try {
			description = await api.describeAuthorize(query);
			granted = [...description.scope];
		} catch (problem) {
			error = problem instanceof ApiError ? problem.message : String(problem);
		}
	}

	function availablePreset(scopes: string[]): boolean {
		return description !== null && scopes.every((scope) => description!.scope.includes(scope));
	}

	function toggle(scope: string, checked: boolean) {
		granted = checked
			? [...new Set([...granted, scope])]
			: granted.filter((item) => item !== scope);
	}

	async function decide(decision: 'approve' | 'deny') {
		if (!description) {
			return;
		}
		submitting = true;
		error = null;
		const body: ConsentDecision = {
			responseType: query.get('response_type') ?? '',
			clientId: query.get('client_id') ?? '',
			redirectUri: query.get('redirect_uri') ?? '',
			state: query.get('state'),
			codeChallenge: query.get('code_challenge'),
			nonce: query.get('nonce'),
			scope: query.get('scope') ?? '',
			decision,
			granted,
			externalId: externalId || undefined,
			bindingLabel: bindingLabel || undefined
		};
		try {
			const result = await api.decideAuthorize(body);
			window.location.assign(result.redirect);
		} catch (problem) {
			error = problem instanceof ApiError ? problem.message : String(problem);
			submitting = false;
		}
	}
</script>

<svelte:head><title>授权 · Lemonkuma</title></svelte:head>

{#if error && !description}
	<Alert variant="destructive">
		<TriangleAlert class="size-4" />
		<AlertTitle>授权失败</AlertTitle>
		<AlertDescription>{error}</AlertDescription>
		<Button class="mt-3" size="sm" variant="outline" onclick={load}>重试</Button>
	</Alert>
{:else if !description}
	<div class="space-y-3">
		<Skeleton class="h-8 w-1/2" />
		<Skeleton class="h-24 w-full" />
	</div>
{:else}
	<Card>
		<CardHeader>
			<CardTitle>{description.app.name}</CardTitle>
			<CardDescription>
				{description.app.description ?? '请求以你的身份访问 Lemonkuma'}
			</CardDescription>
		</CardHeader>
		<CardContent class="space-y-4">
			<p class="text-sm">
				以 <strong>{description.user.displayName ?? '当前用户'}</strong> 的身份授权。
			</p>

			{#if presets.some((preset) => availablePreset(preset.scopes))}
				<div class="flex flex-wrap gap-2">
					{#each presets as preset (preset.key)}
						{#if availablePreset(preset.scopes)}
							<Button
								type="button"
								size="sm"
								variant="outline"
								onclick={() =>
									(granted = preset.scopes.filter((scope) => description!.scope.includes(scope)))}
							>
								{preset.label}
							</Button>
						{/if}
					{/each}
				</div>
			{/if}

			<Separator />

			<div class="space-y-3">
				{#each description.scope as scope (scope)}
					<div class="flex items-start gap-3">
						<Checkbox
							id={`scope-${scope}`}
							checked={granted.includes(scope)}
							onCheckedChange={(checked: boolean | 'indeterminate') =>
								toggle(scope, checked === true)}
						/>
						<Label for={`scope-${scope}`} class="block">
							<span>{scopeLabel(scope)}</span>
							<span class="block text-xs text-muted-foreground">{scopeDescription(scope)}</span>
							{#if scope === 'sync.trigger'}
								<Badge variant="secondary" class="mt-1">会操作你的上游账号</Badge>
							{/if}
						</Label>
					</div>
				{/each}
			</div>

			<details class="text-sm">
				<summary class="cursor-pointer text-muted-foreground">应用侧用户标识（可选）</summary>
				<div class="mt-2 grid gap-2 sm:grid-cols-2">
					<Label class="block">
						外部 ID
						<Input bind:value={externalId} maxlength={128} placeholder="应用自己的稳定用户主键" />
					</Label>
					<Label class="block">
						展示名
						<Input bind:value={bindingLabel} maxlength={64} placeholder="仅用于界面展示" />
					</Label>
				</div>
			</details>

			{#if error}
				<Alert variant="destructive">
					<TriangleAlert class="size-4" />
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			{/if}

			<div class="flex gap-2">
				<Button disabled={submitting} onclick={() => decide('approve')}>同意</Button>
				<Button disabled={submitting} variant="outline" onclick={() => decide('deny')}>拒绝</Button>
			</div>
		</CardContent>
	</Card>
{/if}
