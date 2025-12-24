<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';

	let { data, form } = $props();

	let editMode = $state(false);
	let loading = $state(false);
	let stockAction = $state<'in' | 'out' | 'adjust' | null>(null);
	let stockQuantity = $state(1);
	let stockNote = $state('');
	let showDeleteConfirm = $state(false);

	function formatCurrency(amount: number): string {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD'
		}).format(amount);
	}

	function formatDate(dateStr: string): string {
		return new Date(dateStr).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function resetStockForm() {
		stockAction = null;
		stockQuantity = 1;
		stockNote = '';
	}

	$effect(() => {
		if (form?.success || form?.stockSuccess) {
			editMode = false;
			resetStockForm();
		}
	});
</script>

<svelte:head>
	<title>{data.product.name} - Stock Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center gap-4">
		<a href="/products" class="p-2 hover:bg-gray-100 rounded-lg">
			<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</a>
		<div class="flex-1">
			<h1 class="text-2xl font-bold text-gray-900">{data.product.name}</h1>
			<p class="text-gray-500">SKU: {data.product.sku}</p>
		</div>
		<div class="flex gap-2">
			{#if !editMode}
				<button
					onclick={() => (editMode = true)}
					class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
				>
					Edit
				</button>
			{/if}
			<button
				onclick={() => (showDeleteConfirm = true)}
				class="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition"
			>
				Delete
			</button>
		</div>
	</div>

	{#if form?.error}
		<div class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
			{form.error}
		</div>
	{/if}

	{#if form?.success}
		<div class="p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
			Product updated successfully
		</div>
	{/if}

	<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
		<!-- Main Info -->
		<div class="lg:col-span-2 space-y-6">
			<div class="bg-white rounded-xl border border-gray-200 p-6">
				{#if editMode}
					<form
						method="POST"
						action="?/update"
						use:enhance={() => {
							loading = true;
							return async ({ update }) => {
								loading = false;
								await update();
							};
						}}
						class="space-y-4"
					>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div class="sm:col-span-2">
								<label for="name" class="block text-sm font-medium text-gray-700 mb-1">Name</label>
								<input
									type="text"
									id="name"
									name="name"
									required
									value={data.product.name}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>

							<div>
								<label for="sku" class="block text-sm font-medium text-gray-700 mb-1">SKU</label>
								<input
									type="text"
									id="sku"
									name="sku"
									required
									value={data.product.sku}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>

							<div>
								<label for="categoryId" class="block text-sm font-medium text-gray-700 mb-1">Category</label>
								<select
									id="categoryId"
									name="categoryId"
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								>
									<option value="">No category</option>
									{#each data.categories as category}
										<option value={category.id} selected={category.id === data.product.category_id}>
											{category.name}
										</option>
									{/each}
								</select>
							</div>

							<div class="sm:col-span-2">
								<label for="description" class="block text-sm font-medium text-gray-700 mb-1">Description</label>
								<textarea
									id="description"
									name="description"
									rows="3"
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
								>{data.product.description || ''}</textarea>
							</div>

							<div>
								<label for="minQuantity" class="block text-sm font-medium text-gray-700 mb-1">Low Stock Threshold</label>
								<input
									type="number"
									id="minQuantity"
									name="minQuantity"
									min="0"
									value={data.product.min_quantity}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>

							<div>
								<label for="location" class="block text-sm font-medium text-gray-700 mb-1">Location</label>
								<input
									type="text"
									id="location"
									name="location"
									value={data.product.location || ''}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>

							<div>
								<label for="price" class="block text-sm font-medium text-gray-700 mb-1">Selling Price</label>
								<input
									type="number"
									id="price"
									name="price"
									min="0"
									step="0.01"
									value={data.product.price}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>

							<div>
								<label for="costPrice" class="block text-sm font-medium text-gray-700 mb-1">Cost Price</label>
								<input
									type="number"
									id="costPrice"
									name="costPrice"
									min="0"
									step="0.01"
									value={data.product.cost_price}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								/>
							</div>

							<div class="sm:col-span-2">
								<label for="tags" class="block text-sm font-medium text-gray-700 mb-1">Tags</label>
								<input
									type="text"
									id="tags"
									name="tags"
									value={data.product.tags?.map((t) => t.name).join(', ') || ''}
									class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
									placeholder="tag1, tag2, tag3"
								/>
							</div>
						</div>

						<div class="flex gap-3 pt-4 border-t border-gray-200">
							<button
								type="submit"
								disabled={loading}
								class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
							>
								{loading ? 'Saving...' : 'Save Changes'}
							</button>
							<button
								type="button"
								onclick={() => (editMode = false)}
								class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
							>
								Cancel
							</button>
						</div>
					</form>
				{:else}
					<dl class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div class="sm:col-span-2">
							<dt class="text-sm text-gray-500">Description</dt>
							<dd class="text-gray-900">{data.product.description || '—'}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Category</dt>
							<dd>
								{#if data.product.category}
									<span class="inline-flex items-center gap-1.5">
										<span
											class="w-2 h-2 rounded-full"
											style="background-color: {data.product.category.color}"
										></span>
										{data.product.category.name}
									</span>
								{:else}
									<span class="text-gray-400">—</span>
								{/if}
							</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Location</dt>
							<dd class="text-gray-900">{data.product.location || '—'}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Selling Price</dt>
							<dd class="text-gray-900 font-medium">{formatCurrency(data.product.price)}</dd>
						</div>
						<div>
							<dt class="text-sm text-gray-500">Cost Price</dt>
							<dd class="text-gray-900">{formatCurrency(data.product.cost_price)}</dd>
						</div>
						{#if data.product.tags && data.product.tags.length > 0}
							<div class="sm:col-span-2">
								<dt class="text-sm text-gray-500 mb-1">Tags</dt>
								<dd class="flex flex-wrap gap-1">
									{#each data.product.tags as tag}
										<span class="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-sm">
											{tag.name}
										</span>
									{/each}
								</dd>
							</div>
						{/if}
					</dl>
				{/if}
			</div>

			<!-- Transactions History -->
			<div class="bg-white rounded-xl border border-gray-200">
				<div class="p-4 border-b border-gray-200">
					<h2 class="font-semibold text-gray-900">Stock History</h2>
				</div>
				<div class="p-4">
					{#if data.transactions.length === 0}
						<p class="text-gray-500 text-center py-4">No transactions yet</p>
					{:else}
						<div class="space-y-3">
							{#each data.transactions as tx}
								<div class="flex items-center justify-between p-3 rounded-lg bg-gray-50">
									<div class="flex items-center gap-3">
										<div
											class="w-8 h-8 rounded-full flex items-center justify-center {tx.type === 'in'
												? 'bg-green-100'
												: tx.type === 'out'
													? 'bg-red-100'
													: 'bg-blue-100'}"
										>
											{#if tx.type === 'in'}
												<svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
												</svg>
											{:else if tx.type === 'out'}
												<svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
												</svg>
											{:else}
												<svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
												</svg>
											{/if}
										</div>
										<div>
											<p class="font-medium text-gray-900">
												{tx.type === 'in' ? 'Stock In' : tx.type === 'out' ? 'Stock Out' : 'Adjustment'}
											</p>
											{#if tx.note}
												<p class="text-sm text-gray-500">{tx.note}</p>
											{/if}
										</div>
									</div>
									<div class="text-right">
										<p class="font-medium {tx.type === 'in' ? 'text-green-600' : tx.type === 'out' ? 'text-red-600' : 'text-blue-600'}">
											{tx.type === 'in' ? '+' : tx.type === 'out' ? '-' : ''}{tx.quantity}
										</p>
										<p class="text-xs text-gray-500">{formatDate(tx.created_at)}</p>
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</div>

		<!-- Sidebar -->
		<div class="space-y-6">
			<!-- Stock Card -->
			<div class="bg-white rounded-xl border border-gray-200 p-6">
				<div class="text-center mb-6">
					<p class="text-sm text-gray-500 mb-1">Current Stock</p>
					<p
						class="text-4xl font-bold {data.product.quantity <= data.product.min_quantity
							? data.product.quantity === 0
								? 'text-red-600'
								: 'text-yellow-600'
							: 'text-gray-900'}"
					>
						{data.product.quantity}
					</p>
					{#if data.product.quantity <= data.product.min_quantity}
						<p class="text-sm text-yellow-600 mt-1">
							Low stock (min: {data.product.min_quantity})
						</p>
					{/if}
				</div>

				{#if form?.stockError}
					<div class="mb-4 p-2 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
						{form.stockError}
					</div>
				{/if}

				{#if form?.stockSuccess}
					<div class="mb-4 p-2 bg-green-50 border border-green-200 text-green-700 rounded text-sm">
						Stock updated successfully
					</div>
				{/if}

				{#if stockAction}
					<form
						method="POST"
						action="?/{stockAction === 'in' ? 'stockIn' : stockAction === 'out' ? 'stockOut' : 'adjust'}"
						use:enhance={() => {
							return async ({ update }) => {
								await update();
								await invalidateAll();
							};
						}}
						class="space-y-3"
					>
						<div>
							<label for="stockQuantity" class="block text-sm font-medium text-gray-700 mb-1">
								{stockAction === 'adjust' ? 'New Quantity' : 'Quantity'}
							</label>
							<input
								type="number"
								id="stockQuantity"
								name="quantity"
								bind:value={stockQuantity}
								min={stockAction === 'adjust' ? 0 : 1}
								max={stockAction === 'out' ? data.product.quantity : undefined}
								class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
							/>
						</div>
						<div>
							<label for="stockNote" class="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
							<input
								type="text"
								id="stockNote"
								name="note"
								bind:value={stockNote}
								class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
								placeholder="e.g., Purchase order #123"
							/>
						</div>
						<div class="flex gap-2">
							<button
								type="submit"
								class="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
							>
								Confirm
							</button>
							<button
								type="button"
								onclick={resetStockForm}
								class="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
							>
								Cancel
							</button>
						</div>
					</form>
				{:else}
					<div class="grid grid-cols-3 gap-2">
						<button
							onclick={() => (stockAction = 'in')}
							class="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
						>
							Stock In
						</button>
						<button
							onclick={() => (stockAction = 'out')}
							disabled={data.product.quantity === 0}
							class="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed"
						>
							Stock Out
						</button>
						<button
							onclick={() => (stockAction = 'adjust')}
							class="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
						>
							Adjust
						</button>
					</div>
				{/if}
			</div>

			<!-- Value Card -->
			<div class="bg-white rounded-xl border border-gray-200 p-6">
				<h3 class="font-semibold text-gray-900 mb-4">Inventory Value</h3>
				<dl class="space-y-3">
					<div class="flex justify-between">
						<dt class="text-gray-500">Stock Value</dt>
						<dd class="font-medium text-gray-900">
							{formatCurrency(data.product.quantity * data.product.price)}
						</dd>
					</div>
					<div class="flex justify-between">
						<dt class="text-gray-500">Cost Value</dt>
						<dd class="font-medium text-gray-900">
							{formatCurrency(data.product.quantity * data.product.cost_price)}
						</dd>
					</div>
					<div class="flex justify-between pt-3 border-t border-gray-200">
						<dt class="text-gray-500">Profit Margin</dt>
						<dd class="font-medium text-gray-900">
							{#if data.product.price > 0}
								{(((data.product.price - data.product.cost_price) / data.product.price) * 100).toFixed(1)}%
							{:else}
								—
							{/if}
						</dd>
					</div>
				</dl>
			</div>
		</div>
	</div>
</div>

<!-- Delete Confirmation Modal -->
{#if showDeleteConfirm}
	<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
		<div class="bg-white rounded-xl max-w-md w-full p-6">
			<h3 class="text-lg font-semibold text-gray-900 mb-2">Delete Product</h3>
			<p class="text-gray-600 mb-6">
				Are you sure you want to delete "{data.product.name}"? This action cannot be undone.
			</p>
			<div class="flex gap-3 justify-end">
				<button
					onclick={() => (showDeleteConfirm = false)}
					class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
				>
					Cancel
				</button>
				<form method="POST" action="?/delete">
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
