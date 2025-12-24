<script lang="ts">
	import { enhance } from '$app/forms';
	import type { Category } from '$lib/types';

	let { data, form } = $props();

	let showCreateModal = $state(false);
	let editingCategory = $state<Category | null>(null);
	let deleteConfirmId = $state<string | null>(null);

	let newName = $state('');
	let newDescription = $state('');
	let newColor = $state('#3b82f6');

	const colors = [
		'#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
		'#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1'
	];

	function openEdit(category: Category) {
		editingCategory = category;
		newName = category.name;
		newDescription = category.description || '';
		newColor = category.color;
	}

	function closeModals() {
		showCreateModal = false;
		editingCategory = null;
		deleteConfirmId = null;
		newName = '';
		newDescription = '';
		newColor = '#3b82f6';
	}

	$effect(() => {
		if (form?.success) {
			closeModals();
		}
	});
</script>

<svelte:head>
	<title>Categories - Stock Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<h1 class="text-2xl font-bold text-gray-900">Categories</h1>
		<button
			onclick={() => (showCreateModal = true)}
			class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
		>
			Add Category
		</button>
	</div>

	{#if form?.error}
		<div class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
			{form.error}
		</div>
	{/if}

	{#if data.categories.length === 0}
		<div class="bg-white rounded-xl border border-gray-200 p-12 text-center">
			<svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
			</svg>
			<h3 class="text-lg font-medium text-gray-900 mb-2">No categories yet</h3>
			<p class="text-gray-500 mb-4">Create categories to organize your products</p>
			<button
				onclick={() => (showCreateModal = true)}
				class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
			>
				Add Category
			</button>
		</div>
	{:else}
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
			{#each data.categories as category}
				<div class="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition">
					<div class="flex items-start justify-between mb-3">
						<div class="flex items-center gap-3">
							<div
								class="w-10 h-10 rounded-lg flex items-center justify-center"
								style="background-color: {category.color}20"
							>
								<div
									class="w-4 h-4 rounded-full"
									style="background-color: {category.color}"
								></div>
							</div>
							<div>
								<h3 class="font-semibold text-gray-900">{category.name}</h3>
								<p class="text-sm text-gray-500">{category.product_count || 0} products</p>
							</div>
						</div>
						<div class="flex gap-1">
							<button
								onclick={() => openEdit(category)}
								class="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
							>
								<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
								</svg>
							</button>
							<button
								onclick={() => (deleteConfirmId = category.id)}
								class="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
							>
								<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
								</svg>
							</button>
						</div>
					</div>
					{#if category.description}
						<p class="text-sm text-gray-600">{category.description}</p>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

<!-- Create Modal -->
{#if showCreateModal}
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
		<div class="bg-white rounded-xl max-w-md w-full p-6">
			<h3 class="text-lg font-semibold text-gray-900 mb-4">Create Category</h3>
			<form method="POST" action="?/create" use:enhance class="space-y-4">
				<div>
					<label for="name" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
					<input
						type="text"
						id="name"
						name="name"
						required
						bind:value={newName}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
					/>
				</div>
				<div>
					<label for="description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
					<textarea
						id="description"
						name="description"
						rows="2"
						bind:value={newDescription}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
					></textarea>
				</div>
				<div>
					<label class="block text-sm font-medium text-gray-700 mb-2">Color</label>
					<div class="flex flex-wrap gap-2">
						{#each colors as color}
							<button
								type="button"
								onclick={() => (newColor = color)}
								class="w-8 h-8 rounded-full border-2 transition {newColor === color
									? 'border-gray-900 scale-110'
									: 'border-transparent'}"
								style="background-color: {color}"
							></button>
						{/each}
					</div>
					<input type="hidden" name="color" value={newColor} />
				</div>
				<div class="flex gap-3 pt-2">
					<button
						type="submit"
						class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
					>
						Create
					</button>
					<button
						type="button"
						onclick={closeModals}
						class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
					>
						Cancel
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Edit Modal -->
{#if editingCategory}
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
		<div class="bg-white rounded-xl max-w-md w-full p-6">
			<h3 class="text-lg font-semibold text-gray-900 mb-4">Edit Category</h3>
			<form method="POST" action="?/update" use:enhance class="space-y-4">
				<input type="hidden" name="id" value={editingCategory.id} />
				<div>
					<label for="editName" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
					<input
						type="text"
						id="editName"
						name="name"
						required
						bind:value={newName}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
					/>
				</div>
				<div>
					<label for="editDescription" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
					<textarea
						id="editDescription"
						name="description"
						rows="2"
						bind:value={newDescription}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
					></textarea>
				</div>
				<div>
					<label class="block text-sm font-medium text-gray-700 mb-2">Color</label>
					<div class="flex flex-wrap gap-2">
						{#each colors as color}
							<button
								type="button"
								onclick={() => (newColor = color)}
								class="w-8 h-8 rounded-full border-2 transition {newColor === color
									? 'border-gray-900 scale-110'
									: 'border-transparent'}"
								style="background-color: {color}"
							></button>
						{/each}
					</div>
					<input type="hidden" name="color" value={newColor} />
				</div>
				<div class="flex gap-3 pt-2">
					<button
						type="submit"
						class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
					>
						Save
					</button>
					<button
						type="button"
						onclick={closeModals}
						class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
					>
						Cancel
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
{#if deleteConfirmId}
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
		<div class="bg-white rounded-xl max-w-md w-full p-6">
			<h3 class="text-lg font-semibold text-gray-900 mb-2">Delete Category</h3>
			<p class="text-gray-600 mb-6">
				Are you sure? Products in this category will become uncategorized.
			</p>
			<div class="flex gap-3 justify-end">
				<button
					onclick={closeModals}
					class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
				>
					Cancel
				</button>
				<form method="POST" action="?/delete" use:enhance>
					<input type="hidden" name="id" value={deleteConfirmId} />
					<button
						type="submit"
						class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
					>
						Delete
					</button>
				</form>
			</div>
		</div>
	</div>
{/if}
