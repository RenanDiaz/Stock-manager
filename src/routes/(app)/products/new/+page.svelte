<script lang="ts">
	import { enhance } from '$app/forms';

	let { data, form } = $props();
	let loading = $state(false);
</script>

<svelte:head>
	<title>Add Product - Stock Manager</title>
</svelte:head>

<div class="max-w-2xl mx-auto space-y-6">
	<div class="flex items-center gap-4">
		<a href="/products" class="p-2 hover:bg-gray-100 rounded-lg">
			<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		<h1 class="text-2xl font-bold text-gray-900">Add Product</h1>
	</div>

	<div class="bg-white rounded-xl border border-gray-200 p-6">
		{#if form?.error}
			<div class="mb-6 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
				{form.error}
			</div>
		{/if}

		<form
			method="POST"
			use:enhance={() => {
				loading = true;
				return async ({ update }) => {
					loading = false;
					await update();
				};
			}}
			class="space-y-6"
		>
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<div class="sm:col-span-2">
					<label for="name" class="block text-sm font-medium text-gray-700 mb-1">
						Product Name <span class="text-red-500">*</span>
					</label>
					<input
						type="text"
						id="name"
						name="name"
						required
						value={form?.name || ''}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
						placeholder="Enter product name"
					/>
				</div>

				<div>
					<label for="sku" class="block text-sm font-medium text-gray-700 mb-1">
						SKU <span class="text-red-500">*</span>
					</label>
					<input
						type="text"
						id="sku"
						name="sku"
						required
						value={form?.sku || ''}
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
						placeholder="e.g., PROD-001"
					/>
				</div>

				<div>
					<label for="categoryId" class="block text-sm font-medium text-gray-700 mb-1">
						Category
					</label>
					<select
						id="categoryId"
						name="categoryId"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
					>
						<option value="">No category</option>
						{#each data.categories as category}
							<option value={category.id}>{category.name}</option>
						{/each}
					</select>
				</div>

				<div class="sm:col-span-2">
					<label for="description" class="block text-sm font-medium text-gray-700 mb-1">
						Description
					</label>
					<textarea
						id="description"
						name="description"
						rows="3"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
						placeholder="Optional description"
					></textarea>
				</div>

				<div>
					<label for="quantity" class="block text-sm font-medium text-gray-700 mb-1">
						Initial Quantity
					</label>
					<input
						type="number"
						id="quantity"
						name="quantity"
						min="0"
						value="0"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
					/>
				</div>

				<div>
					<label for="minQuantity" class="block text-sm font-medium text-gray-700 mb-1">
						Low Stock Threshold
					</label>
					<input
						type="number"
						id="minQuantity"
						name="minQuantity"
						min="0"
						value="10"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
					/>
					<p class="text-xs text-gray-500 mt-1">Alert when quantity falls below this</p>
				</div>

				<div>
					<label for="price" class="block text-sm font-medium text-gray-700 mb-1">
						Selling Price
					</label>
					<div class="relative">
						<span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
						<input
							type="number"
							id="price"
							name="price"
							min="0"
							step="0.01"
							value="0"
							class="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
						/>
					</div>
				</div>

				<div>
					<label for="costPrice" class="block text-sm font-medium text-gray-700 mb-1">
						Cost Price
					</label>
					<div class="relative">
						<span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
						<input
							type="number"
							id="costPrice"
							name="costPrice"
							min="0"
							step="0.01"
							value="0"
							class="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
						/>
					</div>
				</div>

				<div>
					<label for="location" class="block text-sm font-medium text-gray-700 mb-1">
						Storage Location
					</label>
					<input
						type="text"
						id="location"
						name="location"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
						placeholder="e.g., Aisle 3, Shelf B"
					/>
				</div>

				<div>
					<label for="tags" class="block text-sm font-medium text-gray-700 mb-1">
						Tags
					</label>
					<input
						type="text"
						id="tags"
						name="tags"
						class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
						placeholder="tag1, tag2, tag3"
					/>
					<p class="text-xs text-gray-500 mt-1">Comma-separated tags</p>
				</div>
			</div>

			<div class="flex gap-3 pt-4 border-t border-gray-200">
				<button
					type="submit"
					disabled={loading}
					class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
				>
					{loading ? 'Creating...' : 'Create Product'}
				</button>
				<a
					href="/products"
					class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
				>
					Cancel
				</a>
			</div>
		</form>
	</div>
</div>
