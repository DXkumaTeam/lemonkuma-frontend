<script lang="ts">
	import { resolve } from '$app/paths';
	import { Card, CardContent, CardDescription, CardTitle } from '#lib/components/ui/card';
	import { ArrowRight } from '@lucide/svelte';
</script>

<svelte:head><title>Lemonkuma</title></svelte:head>

<div class="grid gap-4 sm:grid-cols-2">
	<a href={resolve('/console')}>
		<Card class="h-full transition-colors hover:border-foreground/40">
			<CardContent class="flex items-center justify-between gap-3 pt-6">
				<div>
					<CardTitle>应用控制台</CardTitle>
					<CardDescription>登记应用、管理回调与权限。</CardDescription>
				</div>
				<ArrowRight class="size-4" />
			</CardContent>
		</Card>
	</a>
	<a href={resolve('/device')}>
		<Card class="h-full transition-colors hover:border-foreground/40">
			<CardContent class="flex items-center justify-between gap-3 pt-6">
				<div>
					<CardTitle>设备确认</CardTitle>
					<CardDescription>输入设备上显示的验证码。</CardDescription>
				</div>
				<ArrowRight class="size-4" />
			</CardContent>
		</Card>
	</a>
</div>
