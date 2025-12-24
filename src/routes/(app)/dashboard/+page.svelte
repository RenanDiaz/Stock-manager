<script lang="ts">
	let { data } = $props();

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
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<svelte:head>
	<title>Dashboard - Stock Manager</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
		<a
			href="/products/new"
			class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
		>
			Add Product
		</a>
	</div>

	<!-- Stats -->
	<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-500">Total Products</p>
					<p class="text-2xl font-bold text-gray-900">{data.stats.totalProducts}</p>
				</div>
			</div>
		</div>

		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-500">Inventory Value</p>
					<p class="text-2xl font-bold text-gray-900">{formatCurrency(data.stats.totalValue)}</p>
				</div>
			</div>
		</div>

		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-500">Categories</p>
					<p class="text-2xl font-bold text-gray-900">{data.stats.totalCategories}</p>
				</div>
			</div>
		</div>

		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<div class="flex items-center gap-4">
				<div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
					<svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-500">Low Stock Items</p>
					<p class="text-2xl font-bold text-gray-900">{data.stats.lowStockCount}</p>
				</div>
			</div>
		</div>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<!-- Low Stock Alert -->
		<div class="bg-white rounded-xl border border-gray-200">
			<div class="p-4 border-b border-gray-200">
				<h2 class="font-semibold text-gray-900">Low Stock Alerts</h2>
			</div>
			<div class="p-4">
				{#if data.lowStockProducts.length === 0}
					<p class="text-gray-500 text-center py-8">No low stock items</p>
				{:else}
					<div class="space-y-3">
						{#each data.lowStockProducts as product}
							<a
								href="/products/{product.id}"
								class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition"
							>
								<div class="flex items-center gap-3">
									<div
										class="w-2 h-2 rounded-full {product.quantity === 0
											? 'bg-red-500'
											: 'bg-yellow-500'}"
									></div>
									<div>
										<p class="font-medium text-gray-900">{product.name}</p>
										<p class="text-sm text-gray-500">{product.sku}</p>
									</div>
								</div>
								<div class="text-right">
									<p class="font-medium {product.quantity === 0 ? 'text-red-600' : 'text-yellow-600'}">
										{product.quantity} left
									</p>
									<p class="text-sm text-gray-500">Min: {product.min_quantity}</p>
								</div>
							</a>
						{/each}
					</div>
					{#if data.stats.lowStockCount > 5}
						<a
							href="/products?lowStock=true"
							class="block text-center text-blue-600 hover:text-blue-700 text-sm mt-4"
						>
							View all {data.stats.lowStockCount} items
						</a>
					{/if}
				{/if}
			</div>
		</div>

		<!-- Recent Transactions -->
		<div class="bg-white rounded-xl border border-gray-200">
			<div class="p-4 border-b border-gray-200">
				<h2 class="font-semibold text-gray-900">Recent Activity</h2>
			</div>
			<div class="p-4">
				{#if data.recentTransactions.length === 0}
					<p class="text-gray-500 text-center py-8">No recent activity</p>
				{:else}
					<div class="space-y-3">
						{#each data.recentTransactions as tx}
							<div class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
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
										<p class="font-medium text-gray-900">{tx.product?.name || 'Unknown Product'}</p>
										<p class="text-sm text-gray-500">
											{tx.type === 'in' ? 'Stock In' : tx.type === 'out' ? 'Stock Out' : 'Adjustment'}
											{#if tx.note}
												- {tx.note}
											{/if}
										</p>
									</div>
								</div>
								<div class="text-right">
									<p class="font-medium {tx.type === 'in' ? 'text-green-600' : tx.type === 'out' ? 'text-red-600' : 'text-blue-600'}">
										{tx.type === 'in' ? '+' : tx.type === 'out' ? '-' : ''}{tx.quantity}
									</p>
									<p class="text-sm text-gray-500">{formatDate(tx.created_at)}</p>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	</div>

	<!-- Category Breakdown -->
	{#if data.categoryBreakdown.length > 0}
		<div class="bg-white rounded-xl border border-gray-200">
			<div class="p-4 border-b border-gray-200">
				<h2 class="font-semibold text-gray-900">Products by Category</h2>
			</div>
			<div class="p-4">
				<div class="flex flex-wrap gap-3">
					{#each data.categoryBreakdown as cat}
						<a
							href="/products?category={cat.name}"
							class="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:border-gray-300 transition"
						>
							<span class="w-3 h-3 rounded-full" style="background-color: {cat.color}"></span>
							<span class="font-medium text-gray-900">{cat.name}</span>
							<span class="text-gray-500">({cat.count})</span>
						</a>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</div>
