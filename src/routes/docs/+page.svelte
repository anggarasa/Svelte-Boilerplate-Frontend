<script lang="ts">
	import { scrollTo } from '#lib/animations/index.ts';
	import {
		Accordion,
		Alert,
		Badge,
		Button,
		Card,
		Container,
		IconButton,
		Table,
		Tabs,
		type AccordionItem,
		type Column,
		type TabItem
	} from '#lib/components/index.ts';
	import { config } from '#lib/config/env.ts';
	import { Icon, type IconName } from '#lib/icons/index.ts';
	import { toast } from '#lib/stores/index.ts';

	interface SectionLink {
		id: string;
		label: string;
		icon: IconName;
	}

	const sections: SectionLink[] = [
		{ id: 'getting-started', label: 'Getting started', icon: 'rocket' },
		{ id: 'structure', label: 'Folder structure', icon: 'app-window' },
		{ id: 'environment', label: 'Environment vars', icon: 'settings' },
		{ id: 'components', label: 'UI components', icon: 'palette' },
		{ id: 'api-layer', label: 'API & createQuery', icon: 'globe' },
		{ id: 'extras', label: 'Icons, motion & theme', icon: 'sparks' },
		{ id: 'faq', label: 'FAQ', icon: 'info-circle' }
	];

	interface ScriptRow {
		command: string;
		description: string;
	}

	const scriptColumns: Column<ScriptRow>[] = [
		{ key: 'command', header: 'Command', cell: commandCell },
		{ key: 'description', header: 'What it does' }
	];

	const scriptRows: ScriptRow[] = [
		{ command: 'pnpm dev', description: 'Start Vite dev server on http://localhost:5173' },
		{
			command: 'pnpm build',
			description: 'Build static SPA output into build/ with 200.html fallback'
		},
		{ command: 'pnpm preview', description: 'Preview the production static build locally' },
		{
			command: 'pnpm check',
			description: 'Run svelte-kit sync and svelte-check type verification'
		},
		{ command: 'pnpm lint', description: 'Check Prettier formatting and ESLint rules' },
		{ command: 'pnpm format', description: 'Auto-format all source files with Prettier' },
		{ command: 'pnpm test', description: 'Run Vitest unit and Playwright browser component tests' }
	];

	interface EnvRow {
		name: string;
		defaultVal: string;
		purpose: string;
	}

	const envColumns: Column<EnvRow>[] = [
		{ key: 'name', header: 'Variable', cell: envNameCell },
		{ key: 'defaultVal', header: 'Default' },
		{ key: 'purpose', header: 'Description' }
	];

	const envRows: EnvRow[] = [
		{
			name: 'API_URL',
			defaultVal: 'https://jsonplaceholder.typicode.com',
			purpose: 'Base URL for all requests in src/lib/api/client.ts (trailing slash stripped)'
		},
		{
			name: 'API_TIMEOUT',
			defaultVal: '15000',
			purpose: 'Default per-request timeout in milliseconds via AbortController'
		},
		{
			name: 'APP_NAME',
			defaultVal: 'Svelte Boilerplate',
			purpose: 'Brand title rendered in Navbar, Footer, and page metadata'
		}
	];

	const uiPrimitives = [
		'Accordion',
		'Alert',
		'Avatar',
		'Badge',
		'Button',
		'Card',
		'Checkbox',
		'Dropdown',
		'EmptyState',
		'Field',
		'IconButton',
		'Input',
		'Modal',
		'Pagination',
		'Progress',
		'Select',
		'Skeleton',
		'Spinner',
		'Switch',
		'Table',
		'Tabs',
		'Textarea',
		'Toaster',
		'Tooltip'
	];

	const layoutPrimitives = ['Container', 'Footer', 'Navbar', 'ThemeToggle'];

	const extraTabs: TabItem[] = [
		{ id: 'icons', label: 'Iconoir icons', icon: 'sparks' },
		{ id: 'animations', label: 'GSAP, Motion & Lenis', icon: 'play' },
		{ id: 'theming', label: 'Tailwind v4 theme', icon: 'palette' }
	];

	let activeExtraTab = $state('icons');

	const quickStartCmd = `pnpm install\ncp .env.example .env\npnpm dev`;

	const folderTree = `src/
├── env.ts                  # SvelteKit 3 defineEnvVars ($app/env/public)
├── routes/
│   ├── +layout.svelte      # Navbar, Footer, Toaster, theme & smooth scroll init
│   ├── +layout.ts          # ssr = false (SPA mode)
│   ├── +page.svelte        # Hero landing page (GSAP + countUp)
│   ├── components/         # Interactive showcase for all 28 components
│   ├── api-demo/           # Live createQuery + CRUD demo
│   └── docs/               # This documentation page
└── lib/
    ├── index.ts            # Barrel re-exports (#lib/index.ts)
    ├── animations/         # gsap.ts, smooth-scroll.ts (Lenis), actions.ts (Motion)
    ├── api/                # client.ts, errors.ts, types.ts, services/
    ├── components/         # ui/ (24) & layout/ (4)
    ├── config/env.ts       # Typed config wrapper over $app/env/public
    ├── hooks/query.svelte.ts
    ├── icons/              # <Icon /> + curated Iconoir SVG registry
    ├── stores/             # theme.svelte.ts, toast.svelte.ts, auth.svelte.ts
    └── utils/              # cn(), formatNumber(), formatDate(), debounce()`;

	const querySnippet = `import { createQuery, postsService } from '#lib/index.ts';

let page = $state(1);

// Tracks reactive state read synchronously inside the fetcher
// and cancels previous in-flight requests via AbortSignal.
const posts = createQuery((signal) =>
  postsService.list({ _page: page, _limit: 6 }, { signal })
);`;

	const iconSnippet = `<!-- 1. Add SVG import to src/lib/icons/registry.ts -->
import bell from 'iconoir/icons/regular/bell.svg?raw';

<!-- 2. Render anywhere with full TypeScript autocomplete -->
<Icon name="bell" size={20} />`;

	const animSnippet = `<script lang="ts">
  import { reveal, revealChildren, countUp, scrollTo } from '#lib/animations/index.ts';
${'</'}script>

<div use:reveal>Fades in once when scrolled into view</div>
<ul use:revealChildren={{ stagger: 0.08 }}>...</ul>
<span use:countUp={1300}>0</span>
<button onclick={() => scrollTo('#getting-started')}>Jump</button>`;

	const themeSnippet = `/* src/routes/layout.css */
:root {
  --primary: oklch(55% 0.22 275);
  --surface: oklch(100% 0 0);
}
.dark {
  --primary: oklch(68% 0.19 275);
  --surface: oklch(20% 0.018 265);
}`;

	const faqItems: AccordionItem[] = [
		{
			title: 'Why do imports use full extensions like #lib/components/index.ts?',
			content:
				'The #lib/* subpath import in package.json maps directly to ./src/lib/* using Node/TypeScript ESM resolution rules. Inside src/routes/*, including the explicit filename (for example #lib/index.ts or #lib/components/index.ts) ensures both Vite and svelte-check resolve cleanly.',
			open: true
		},
		{
			title: 'How do I deploy this static SPA?',
			content:
				'Run pnpm build to output static assets into build/ with a 200.html SPA fallback generated by @sveltejs/adapter-static. Serve the build/ directory on any static host (Nginx, Cloudflare Pages, Vercel, Netlify, or S3) configured to route unknown paths to 200.html.'
		},
		{
			title: 'How do I wire a real backend auth endpoint?',
			content:
				'Update API_URL in .env, add login/refresh endpoints in src/lib/api/services/, and configure getToken / onUnauthorized inside src/lib/stores/auth.svelte.ts. setupAuth() in src/routes/+layout.svelte hooks these callbacks into every api.* request.'
		},
		{
			title: 'Why do Playwright browser tests need Chromium installed?',
			content:
				'Vitest runs two projects: a Node server project for unit specs and a browser project (@vitest/browser-playwright) for .svelte.spec.ts component tests. Run pnpm exec playwright install chromium once before running the browser test project.'
		}
	];

	async function copyText(text: string, label: string) {
		try {
			await navigator.clipboard.writeText(text);
			toast.success('Copied', `${label} copied to clipboard.`);
		} catch {
			toast.error('Copy failed', 'Clipboard access is unavailable in this context.');
		}
	}
</script>

<svelte:head>
	<title>Documentation — {config.appName}</title>
</svelte:head>

<Container size="xl" class="py-12">
	<div class="border-b pb-8">
		<Badge variant="primary"><Icon name="code" size={14} /> Frontend Boilerplate Docs</Badge>
		<h1 class="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
			{config.appName} Documentation
		</h1>
		<p class="mt-3 max-w-2xl text-base text-muted">
			Everything you need to build with this Svelte 5, SvelteKit 3 SPA, Tailwind CSS v4, TypeScript,
			Iconoir, GSAP, Motion, and Lenis starter.
		</p>
		<div class="mt-6 flex flex-wrap gap-3">
			<Button href="/components" icon="app-window">Component gallery</Button>
			<Button href="/api-demo" variant="outline" icon="database">Live API demo</Button>
		</div>
	</div>

	<div class="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr]">
		<aside class="hidden lg:block">
			<nav class="sticky top-24 space-y-1" aria-label="Documentation sections">
				<p class="px-3 pb-2 text-xs font-semibold tracking-wider text-muted uppercase">
					On this page
				</p>
				{#each sections as sec (sec.id)}
					<button
						type="button"
						onclick={() => scrollTo(`#${sec.id}`, -88)}
						class="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
					>
						<Icon name={sec.icon} size={16} />
						{sec.label}
					</button>
				{/each}
			</nav>
		</aside>

		<div class="min-w-0 space-y-14">
			<section id="getting-started" class="scroll-mt-24 space-y-5">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Getting started</h2>
					<p class="mt-1 text-sm text-muted">
						Install dependencies, copy the environment template, and start Vite.
					</p>
				</div>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">Terminal</span>
						<IconButton
							icon="copy"
							label="Copy quick start commands"
							size="sm"
							onclick={() => copyText(quickStartCmd, 'Quick start commands')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{quickStartCmd}</code
						></pre>
				</Card>

				<Table columns={scriptColumns} rows={scriptRows} rowKey={(r: ScriptRow) => r.command} />
			</section>

			<section id="structure" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Folder structure</h2>
					<p class="mt-1 text-sm text-muted">
						All reusable primitives are re-exported from <code>#lib/index.ts</code>.
					</p>
				</div>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">Directory layout</span>
						<IconButton
							icon="copy"
							label="Copy directory layout"
							size="sm"
							onclick={() => copyText(folderTree, 'Folder structure')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{folderTree}</code
						></pre>
				</Card>
			</section>

			<section id="environment" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Environment variables</h2>
					<p class="mt-1 text-sm text-muted">
						Declared with SvelteKit 3 <code>defineEnvVars</code> in <code>src/env.ts</code> and
						exposed via <code>$app/env/public</code>.
					</p>
				</div>

				<Alert variant="info" title="Static SPA bundling">
					All variables in <code>src/env.ts</code> use <code>public: true</code> and
					<code>static: true</code>, so values are validated and inlined at build time.
				</Alert>

				<Table columns={envColumns} rows={envRows} rowKey={(r: EnvRow) => r.name} />
			</section>

			<section id="components" class="scroll-mt-24 space-y-5">
				<div class="flex flex-wrap items-end justify-between gap-3">
					<div>
						<h2 class="text-2xl font-bold tracking-tight">UI &amp; layout components</h2>
						<p class="mt-1 text-sm text-muted">
							{uiPrimitives.length} UI primitives + {layoutPrimitives.length} layout components built
							with Svelte 5 runes and snippets.
						</p>
					</div>
					<Button href="/components" variant="outline" size="sm" iconRight="arrow-right">
						Open live showcase
					</Button>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<Card title="UI primitives (24)">
						<div class="flex flex-wrap gap-1.5">
							{#each uiPrimitives as name (name)}
								<Badge variant="neutral">{name}</Badge>
							{/each}
						</div>
					</Card>
					<Card title="Layout components (4)">
						<div class="flex flex-wrap gap-1.5">
							{#each layoutPrimitives as name (name)}
								<Badge variant="primary">{name}</Badge>
							{/each}
						</div>
						<p class="mt-4 text-sm text-muted">
							<code>Navbar</code>, <code>Footer</code>, and <code>Toaster</code> are wired globally
							in
							<code>src/routes/+layout.svelte</code>.
						</p>
					</Card>
				</div>
			</section>

			<section id="api-layer" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">API client &amp; createQuery</h2>
					<p class="mt-1 text-sm text-muted">
						Typed <code>fetch</code> wrapper in <code>src/lib/api/client.ts</code> with timeout,
						<code>AbortSignal</code> cancellation, <code>ApiError</code> normalization, and Bearer token
						injection.
					</p>
				</div>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">Reactive fetching example</span>
						<IconButton
							icon="copy"
							label="Copy createQuery snippet"
							size="sm"
							onclick={() => copyText(querySnippet, 'createQuery snippet')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{querySnippet}</code
						></pre>
				</Card>
			</section>

			<section id="extras" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Icons, animations &amp; theming</h2>
					<p class="mt-1 text-sm text-muted">
						Curated Iconoir SVGs, reduced-motion-aware animations, and Tailwind v4 design tokens.
					</p>
				</div>

				<Card>
					<Tabs items={extraTabs} bind:value={activeExtraTab}>
						{#snippet panel(tabId)}
							{#if tabId === 'icons'}
								<pre
									class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
										>{iconSnippet}</code
									></pre>
							{:else if tabId === 'animations'}
								<pre
									class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
										>{animSnippet}</code
									></pre>
							{:else}
								<pre
									class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
										>{themeSnippet}</code
									></pre>
							{/if}
						{/snippet}
					</Tabs>
				</Card>
			</section>

			<section id="faq" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
				</div>
				<Accordion items={faqItems} />
			</section>
		</div>
	</div>
</Container>

{#snippet commandCell(row: ScriptRow)}
	<code class="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium">
		{row.command}
	</code>
{/snippet}

{#snippet envNameCell(row: EnvRow)}
	<code class="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium">
		{row.name}
	</code>
{/snippet}
