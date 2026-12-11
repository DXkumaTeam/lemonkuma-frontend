<script lang="ts">
	import { Button } from '#lib/components/ui/button';
	import { Input } from '#lib/components/ui/input';
	import { untrack } from 'svelte';
	import { currentUser, setCurrentUser } from '#lib/api';

	let value = $state(untrack(() => currentUser() ?? ''));
	let saved = $derived(value.trim().length > 0);

	function save() {
		setCurrentUser(value.trim());
	}
</script>

<form class="flex items-center gap-2" onsubmit={(event) => (event.preventDefault(), save())}>
	<Input
		class="h-8 w-44"
		placeholder="占位登录：用户 id 或显示名"
		bind:value
		aria-label="当前用户"
	/>
	<Button type="submit" variant="outline" size="sm">{saved ? '切换' : '登录'}</Button>
</form>
