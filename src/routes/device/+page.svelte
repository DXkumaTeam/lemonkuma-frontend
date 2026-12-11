<script lang="ts">
	import { onMount } from 'svelte';
	import { Alert, AlertDescription, AlertTitle } from '#lib/components/ui/alert';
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
	import { api, ApiError, type DeviceDescription } from '#lib/api';
	import { scopeLabel } from '#lib/scopes';
	import { KeyRound, TriangleAlert } from '@lucide/svelte';

	let userCode = $state('');
	let description = $state<DeviceDescription | null>(null);
	let granted = $state<string[]>([]);
	let error = $state<string | null>(null);
	let message = $state<string | null>(null);
	let busy = $state(false);

	onMount(async () => {
		const code = new URLSearchParams(window.location.search).get('user_code');
		if (code) {
			userCode = code;
			await load();
		}
	});

	async function load() {
		busy = true;
		error = null;
		message = null;
		try {
			description = await api.describeDevice(userCode.trim());
			granted = [...description.scope];
		} catch (problem) {
			description = null;
			error = problem instanceof ApiError ? problem.message : String(problem);
		} finally {
			busy = false;
		}
	}

	async function decide(decision: 'approve' | 'deny') {
		busy = true;
		error = null;
		try {
			const result = await api.decideDevice(userCode.trim(), decision, granted);
			message = result.message;
			description = null;
		} catch (problem) {
			error = problem instanceof ApiError ? problem.message : String(problem);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>设备确认 · Lemonkuma</title></svelte:head>

<Card>
	<CardHeader>
		<CardTitle class="flex items-center gap-2"><KeyRound class="size-4" /> 设备授权</CardTitle>
		<CardDescription>输入设备上显示的验证码，确认后回到设备即可。</CardDescription>
	</CardHeader>
	<CardContent class="space-y-4">
		<form class="flex items-end gap-2" onsubmit={(event) => (event.preventDefault(), load())}>
			<Label class="block flex-1">
				验证码
				<Input
					bind:value={userCode}
					placeholder="XXXX-XXXX"
					autocomplete="one-time-code"
					required
				/>
			</Label>
			<Button type="submit" variant="outline" disabled={busy || !userCode.trim()}>查找</Button>
		</form>

		{#if message}
			<Alert>
				<AlertTitle>{message}</AlertTitle>
				<AlertDescription>可以回到设备继续操作。</AlertDescription>
			</Alert>
		{/if}

		{#if description}
			<div class="space-y-3 rounded-lg border p-3">
				{#if description.appName}
					<p class="text-sm"><strong>{description.appName}</strong> 请求：</p>
				{/if}
				{#each description.scope as scope (scope)}
					<div class="flex items-center gap-3">
						<Checkbox
							id={`device-scope-${scope}`}
							checked={granted.includes(scope)}
							onCheckedChange={(checked: boolean | 'indeterminate') =>
								(granted =
									checked === true
										? [...new Set([...granted, scope])]
										: granted.filter((item) => item !== scope))}
						/>
						<Label for={`device-scope-${scope}`}>{scopeLabel(scope)}</Label>
					</div>
				{/each}
				<div class="flex gap-2">
					<Button disabled={busy} onclick={() => decide('approve')}>同意</Button>
					<Button disabled={busy} variant="outline" onclick={() => decide('deny')}>拒绝</Button>
				</div>
			</div>
		{/if}

		{#if error}
			<Alert variant="destructive">
				<TriangleAlert class="size-4" />
				<AlertDescription>{error}</AlertDescription>
			</Alert>
		{/if}
	</CardContent>
</Card>
