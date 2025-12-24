<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';

	let { data } = $props();

	let searchValue = $state(data.filters.search || '');

	function updateFilters(key: string, value: string | boolean | null) {
		const url = new URL($page.url);
		if (value === null || value === '' || value === false) {
			url.searchParams.delete(key);
		} else {
			url.searchParams.set(key, String(value));
		}
		goto(url.toString(), { replaceState: true });
	}

	function handleSearch(e: Event) {
		e.preventDefault();
		updateFilters('search', searchValue || null);
	}

	function formatCurrency(amount: number): string {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD'
		}).format(amount);
	}
</script>

<svelte:head>
	<title>Products - Stock Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<h1 class="text-2xl font-bold text-gray-900">Products</h1>
		<a
			href="/products/new"
			class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
		>
			Add Product
		</a>
	</div>

	<!-- Filters -->
	<div class="bg-white rounded-xl border border-gray-200 p-4">
		<div class="flex flex-col lg:flex-row gap-4">
			<form onsubmit={handleSearch} class="flex-1">
				<div class="relative">
					<input
						type="text"
						bind:value={searchValue}
						placeholder="Search products..."
						class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
					/>
					<svg
						class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
					</svg>
				</div>
			</form>

			<div class="flex flex-wrap gap-3">
				<select
					value={data.filters.category || ''}
					onchange={(e) => updateFilters('category', e.currentTarget.value || null)}
					class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
				>
					<option value="">All Categories</option>
					{#each data.categories as category}
						<option value={category.id}>{category.name}</option>
					{/each}
				</select>

				<select
					value={data.filters.sortBy || 'created_at'}
					onchange={(e) => updateFilters('sortBy', e.currentTarget.value)}
					class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
				>
					<option value="created_at">Date Added</option>
					<option value="name">Name</option>
					<option value="quantity">Quantity</option>
					<option value="price">Price</option>
				</select>

				<button
					onclick={() => updateFilters('sortOrder', data.filters.sortOrder === 'asc' ? 'desc' : 'asc')}
					class="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
					title="Toggle sort order"
				>
					{#if data.filters.sortOrder === 'asc'}
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
						</svg>
					{:else}
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
						</svg>
					{/if}
				</button>

				<button
					onclick={() => updateFilters('lowStock', !data.filters.lowStock)}
					class="px-3 py-2 border rounded-lg transition {data.filters.lowStock
						? 'bg-yellow-100 border-yellow-300 text-yellow-700'
						: 'border-gray-300 hover:bg-gray-50'}"
				>
					Low Stock Only
				</button>
			</div>
		</div>
	</div>

	<!-- Products List -->
	{#if data.products.length === 0}
		<div class="bg-white rounded-xl border border-gray-200 p-12 text-center">
			<svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
			</svg>
			<h3 class="text-lg font-medium text-gray-900 mb-2">No products found</h3>
			<p class="text-gray-500 mb-4">
				{#if data.filters.search || data.filters.category || data.filters.lowStock}
					Try adjusting your filters
				{:else}
					Get started by adding your first product
				{/if}
			</p>
			<a
				href="/products/new"
				class="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
			>
				Add Product
			</a>
		</div>
	{:else}
		<div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
			<div class="overflow-x-auto">
				<table class="w-full">
					<thead class="bg-gray-50 border-b border-gray-200">
						<tr>
							<th class="text-left px-4 py-3 text-sm font-medium text-gray-500">Product</th>
							<th class="text-left px-4 py-3 text-sm font-medium text-gray-500">SKU</th>
							<th class="text-left px-4 py-3 text-sm font-medium text-gray-500">Category</th>
							<th class="text-right px-4 py-3 text-sm font-medium text-gray-500">Quantity</th>
							<th class="text-right px-4 py-3 text-sm font-medium text-gray-500">Price</th>
							<th class="text-right px-4 py-3 text-sm font-medium text-gray-500"></th>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-200">
						{#each data.products as product}
							<tr class="hover:bg-gray-50">
								<td class="px-4 py-3">
									<a href="/products/{product.id}" class="font-medium text-gray-900 hover:text-blue-600">
										{product.name}
									</a>
									{#if product.tags && product.tags.length > 0}
										<div class="flex gap-1 mt-1">
											{#each product.tags.slice(0, 3) as tag}
												<span class="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
													{tag.name}
												</span>
											{/each}
											{#if product.tags.length > 3}
												<span class="text-xs text-gray-500">+{product.tags.length - 3}</span>
											{/if}
										</div>
									{/if}
								</td>
								<td class="px-4 py-3 text-sm text-gray-500">{product.sku}</td>
								<td class="px-4 py-3">
									{#if product.category}
										<span
											class="inline-flex items-center gap-1.5 text-sm"
										>
											<span
												class="w-2 h-2 rounded-full"
												style="background-color: {product.category.color}"
											></span>
											{product.category.name}
										</span>
									{:else}
										<span class="text-gray-400">—</span>
									{/if}
								</td>
								<td class="px-4 py-3 text-right">
									<span
										class="font-medium {product.quantity <= product.min_quantity
											? product.quantity === 0
												? 'text-red-600'
												: 'text-yellow-600'
											: 'text-gray-900'}"
									>
										{product.quantity}
									</span>
									{#if product.quantity <= product.min_quantity}
										<span class="text-xs text-gray-500 ml-1">(min: {product.min_quantity})</span>
									{/if}
								</td>
								<td class="px-4 py-3 text-right text-gray-900">
									{formatCurrency(product.price)}
								</td>
								<td class="px-4 py-3 text-right">
									<a
										href="/products/{product.id}"
										class="text-blue-600 hover:text-blue-700 text-sm"
									>
										View
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{/if}
</div>
