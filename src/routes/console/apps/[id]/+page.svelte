<script lang="ts">
	import { page } from '$app/state';
	import AppEditor from '#lib/components/app-editor.svelte';
</script>

<svelte:head><title>编辑应用 · Lemonkuma</title></svelte:head>
<AppEditor appId={page.params.id} />
