<script lang="ts">
	import { slide } from 'svelte/transition';
	import { page } from '$app/state';
	import { config } from '../../config/env';
	import { Icon } from '../../icons';
	import { cn } from '../../utils/cn';
	import IconButton from '../ui/IconButton.svelte';
	import Container from './Container.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	interface NavLink {
		href: string;
		label: string;
	}

	let { links }: { links: NavLink[] } = $props();
	let menuOpen = $state(false);

	const isActive = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);

	// Close the mobile menu after navigating.
	$effect(() => {
		void page.url.pathname;
		menuOpen = false;
	});
</script>

<header class="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
	<Container size="xl" class="flex h-16 items-center justify-between">
		<a href="/" class="flex items-center gap-2 font-semibold tracking-tight">
			<span
				class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
			>
				<Icon name="flash" size={18} />
			</span>
			{config.appName}
		</a>

		<nav class="hidden items-center gap-1 md:flex" aria-label="Main">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={isActive(link.href) ? 'page' : undefined}
					class={cn(
						'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
						isActive(link.href)
							? 'bg-surface-muted text-foreground'
							: 'text-muted hover:text-foreground'
					)}
				>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-1">
			<ThemeToggle />
			<IconButton
				class="md:hidden"
				icon={menuOpen ? 'xmark' : 'menu'}
				label={menuOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={menuOpen}
				onclick={() => (menuOpen = !menuOpen)}
			/>
		</div>
	</Container>

	{#if menuOpen}
		<nav transition:slide={{ duration: 200 }} class="border-t md:hidden" aria-label="Mobile">
			<Container size="xl" class="flex flex-col gap-1 py-3">
				{#each links as link (link.href)}
					<a
						href={link.href}
						class={cn(
							'rounded-lg px-3 py-2.5 text-sm font-medium',
							isActive(link.href) ? 'bg-surface-muted' : 'text-muted'
						)}
					>
						{link.label}
					</a>
				{/each}
			</Container>
		</nav>
	{/if}
</header>
