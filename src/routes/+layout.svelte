<script lang="ts">
	import { resolve } from '$app/paths';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import UserBadge from '#lib/components/user-badge.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="mx-auto flex min-h-svh max-w-3xl flex-col gap-6 p-4 sm:p-6">
	<header class="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
		<nav class="flex items-center gap-4 text-sm">
			<a class="font-semibold" href={resolve('/')}>Lemonkuma</a>
			<a class="text-muted-foreground hover:text-foreground" href={resolve('/console')}>控制台</a>
			<a class="text-muted-foreground hover:text-foreground" href={resolve('/device')}>设备确认</a>
		</nav>
		<UserBadge />
	</header>
	<main class="flex-1">{@render children()}</main>
	<footer class="text-xs text-muted-foreground">Lemonkuma · OAuth 授权服务器前端</footer>
</div>
