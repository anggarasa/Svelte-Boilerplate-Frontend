<script lang="ts">
	import { postsService, type Post } from '#lib/api/index.ts';
	import {
		Alert,
		Button,
		Card,
		Container,
		EmptyState,
		Input,
		Pagination,
		Skeleton,
		Textarea
	} from '#lib/components/index.ts';
	import { createQuery } from '#lib/hooks/query.svelte.ts';
	import { getErrorMessage } from '#lib/api/errors.ts';
	import { revealChildren } from '#lib/animations/index.ts';
	import { toast } from '#lib/stores/index.ts';

	const PAGE_SIZE = 6;
	const TOTAL_PAGES = 10; // JSONPlaceholder has 100 posts

	let page = $state(1);
	// Re-fetches automatically (cancelling the previous request) whenever `page` changes.
	const posts = createQuery((signal) =>
		postsService.list({ _page: page, _limit: PAGE_SIZE }, { signal })
	);

	let title = $state('');
	let body = $state('');
	let submitting = $state(false);
	let created = $state<Post[]>([]);

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		submitting = true;
		try {
			const post = await postsService.create({ userId: 1, title, body });
			created.unshift(post);
			toast.success('Post created', `Server returned id ${post.id}.`);
			title = body = '';
		} catch (e) {
			toast.error('Could not create post', getErrorMessage(e));
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head><title>API demo</title></svelte:head>

<Container class="py-12">
	<h1 class="text-3xl font-bold tracking-tight">API integration</h1>
	<p class="mt-2 text-muted">
		Live calls to <code>PUBLIC_API_URL</code> through the typed client in <code>src/lib/api</code>.
	</p>

	<div class="mt-10 grid gap-8 lg:grid-cols-[1fr_20rem]">
		<section aria-labelledby="posts-heading">
			<h2 id="posts-heading" class="mb-4 text-xl font-semibold">Posts</h2>

			{#if posts.error}
				<Alert variant="danger" title="Request failed">
					{posts.error}
				</Alert>
				<Button class="mt-3" variant="outline" icon="refresh" onclick={() => posts.refetch()}>
					Retry
				</Button>
			{:else if posts.loading}
				<div class="grid gap-4 sm:grid-cols-2">
					{#each { length: PAGE_SIZE }, i (i)}<Skeleton class="h-32 rounded-2xl" />{/each}
				</div>
			{:else if posts.data?.length}
				{#key page}
					<ul class="grid gap-4 sm:grid-cols-2" use:revealChildren>
						{#each posts.data as post (post.id)}
							<li>
								<Card interactive class="h-full">
									<p class="text-xs text-muted">#{post.id}</p>
									<h3 class="mt-1 line-clamp-1 font-semibold capitalize">{post.title}</h3>
									<p class="mt-2 line-clamp-3 text-sm text-muted">{post.body}</p>
								</Card>
							</li>
						{/each}
					</ul>
				{/key}
				<Pagination class="mt-6" bind:page totalPages={TOTAL_PAGES} />
			{:else}
				<EmptyState title="No posts" description="The API returned an empty list." />
			{/if}
		</section>

		<aside class="flex flex-col gap-6">
			<Card title="Create a post" description="POST /posts (JSONPlaceholder fakes the write).">
				<form class="flex flex-col gap-4" onsubmit={submit}>
					<Input label="Title" bind:value={title} required />
					<Textarea label="Body" bind:value={body} required />
					<Button type="submit" loading={submitting} icon="plus">Create</Button>
				</form>
			</Card>

			{#if created.length}
				<Card title="Created this session">
					<ul class="space-y-2 text-sm">
						{#each created as post (post.id + post.title)}
							<li class="truncate"><span class="text-muted">#{post.id}</span> {post.title}</li>
						{/each}
					</ul>
				</Card>
			{/if}
		</aside>
	</div>
</Container>
