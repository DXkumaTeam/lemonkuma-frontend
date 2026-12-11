<script lang="ts">
	import { Button } from '#lib/components/ui/button';
	import { Checkbox } from '#lib/components/ui/checkbox';
	import { Input } from '#lib/components/ui/input';
	import { Label } from '#lib/components/ui/label';
	import * as Select from '#lib/components/ui/select';
	import { Textarea } from '#lib/components/ui/textarea';
	import { untrack } from 'svelte';
	import type { AppInput, AppRecord, DeploymentKind } from '#lib/api';
	import { scopeDescription, scopeLabel } from '#lib/scopes';

	let {
		initial = null,
		scopes,
		kinds,
		busy = false,
		onsubmit
	}: {
		initial?: AppRecord | null;
		scopes: string[];
		kinds: DeploymentKind[];
		busy?: boolean;
		onsubmit: (input: AppInput) => void;
	} = $props();

	let name = $state(untrack(() => initial?.name ?? ''));
	let description = $state(untrack(() => initial?.description ?? ''));
	let homepage = $state(untrack(() => initial?.homepage ?? ''));
	let deploymentKind = $state<DeploymentKind>(untrack(() => initial?.deploymentKind ?? 'Public'));
	let redirectUris = $state(untrack(() => (initial?.redirectUris ?? []).join('\n')));
	let selected = $state<string[]>(untrack(() => initial?.scopes ?? []));

	function submit() {
		onsubmit({
			name: name.trim(),
			description: description.trim(),
			homepage: homepage.trim(),
			deploymentKind,
			redirectUris: redirectUris
				.split(/\r?\n/)
				.map((line) => line.trim())
				.filter(Boolean),
			scopes: selected
		});
	}
</script>

<form class="space-y-4" onsubmit={(event) => (event.preventDefault(), submit())}>
	<Label class="block">
		名称
		<Input bind:value={name} maxlength={20} required />
	</Label>
	<Label class="block">
		描述
		<Input bind:value={description} maxlength={100} />
	</Label>
	<Label class="block">
		主页
		<Input bind:value={homepage} maxlength={400} />
	</Label>
	<Label class="block">
		部署形态
		<Select.Root type="single" bind:value={deploymentKind}>
			<Select.Trigger class="w-full">{deploymentKind}</Select.Trigger>
			<Select.Content>
				{#each kinds as kind (kind)}
					<Select.Item value={kind}>{kind}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</Label>
	<Label class="block">
		回调地址（每行一个，最多 10 个）
		<Textarea bind:value={redirectUris} rows={4} placeholder="https://app.example/callback" />
	</Label>
	<fieldset class="space-y-2 rounded-lg border p-3">
		<legend class="px-1 text-sm">权限</legend>
		{#each scopes as scope (scope)}
			<div class="flex items-start gap-3">
				<Checkbox
					id={`app-scope-${scope}`}
					checked={selected.includes(scope)}
					onCheckedChange={(checked: boolean | 'indeterminate') =>
						(selected =
							checked === true
								? [...new Set([...selected, scope])]
								: selected.filter((item) => item !== scope))}
				/>
				<Label for={`app-scope-${scope}`}>
					<span>{scopeLabel(scope)}</span>
					<span class="block text-xs text-muted-foreground">{scopeDescription(scope)}</span>
				</Label>
			</div>
		{/each}
	</fieldset>
	<Button type="submit" disabled={busy || !name.trim()}>
		{initial ? '保存' : '创建'}
	</Button>
</form>
