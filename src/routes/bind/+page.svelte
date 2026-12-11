<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { Alert, AlertDescription, AlertTitle } from '#lib/components/ui/alert';
	import { Button } from '#lib/components/ui/button';
	import { Card, CardContent, CardHeader, CardTitle } from '#lib/components/ui/card';
	import { CheckCircle2, TriangleAlert } from '@lucide/svelte';

	let status = $state('');
	let message = $state('');

	onMount(() => {
		const query = new URLSearchParams(window.location.search);
		status = query.get('status') ?? '';
		message = query.get('message') ?? '';
	});

	const reasons: Record<string, string> = {
		unknown_binding: '绑定会话不存在或已过期，请重新发起绑定。',
		invalid_request: '回调缺少 code。',
		provider_disabled: '本实例没有配置 Lxns。',
		binding_failed: '上游拒绝了这次绑定。'
	};
</script>

<svelte:head><title>绑定结果 · Lemonkuma</title></svelte:head>

<Card>
	<CardHeader>
		<CardTitle>账号绑定</CardTitle>
	</CardHeader>
	<CardContent class="space-y-4">
		{#if status === 'done'}
			<Alert>
				<CheckCircle2 class="size-4" />
				<AlertTitle>绑定完成</AlertTitle>
				<AlertDescription>可以回到 Lemonkuma 继续操作。</AlertDescription>
			</Alert>
		{:else if status}
			<Alert variant="destructive">
				<TriangleAlert class="size-4" />
				<AlertTitle>绑定失败</AlertTitle>
				<AlertDescription>{message || reasons[status] || '未知原因。'}</AlertDescription>
			</Alert>
		{:else}
			<p class="text-sm text-muted-foreground">没有回调状态。</p>
		{/if}
		<a href={resolve('/console')}><Button variant="outline">回到控制台</Button></a>
	</CardContent>
</Card>
