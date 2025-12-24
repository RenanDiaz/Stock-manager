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
			day: 'numeric'
		});
	}

	// Calculate max for chart scaling
	const maxDailyValue = Math.max(
		...data.dailyStats.map(([, stats]) => Math.max(stats.in, stats.out)),
		1
	);
</script>

<svelte:head>
	<title>Reports - Stock Manager</title>
</svelte:head>

<div class="space-y-6">
	<h1 class="text-2xl font-bold text-gray-900">Reports & Analytics</h1>

	<!-- Summary Stats -->
	<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
		<div class="bg-white rounded-xl border border-gray-200 p-4">
			<p class="text-sm text-gray-500">Total Products</p>
			<p class="text-2xl font-bold text-gray-900">{data.stats.totalProducts}</p>
		</div>
		<div class="bg-white rounded-xl border border-gray-200 p-4">
			<p class="text-sm text-gray-500">Inventory Value</p>
			<p class="text-2xl font-bold text-gray-900">{formatCurrency(data.stats.totalValue)}</p>
		</div>
		<div class="bg-white rounded-xl border border-gray-200 p-4">
			<p class="text-sm text-gray-500">Total Stock In</p>
			<p class="text-2xl font-bold text-green-600">{data.stats.totalIn}</p>
		</div>
		<div class="bg-white rounded-xl border border-gray-200 p-4">
			<p class="text-sm text-gray-500">Total Stock Out</p>
			<p class="text-2xl font-bold text-red-600">{data.stats.totalOut}</p>
		</div>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<!-- Stock Movement Chart -->
		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<h2 class="font-semibold text-gray-900 mb-4">Stock Movement (Last 14 Days)</h2>
			{#if data.dailyStats.length === 0}
				<p class="text-gray-500 text-center py-8">No data available</p>
			{:else}
				<div class="space-y-2">
					{#each data.dailyStats as [date, stats]}
						<div class="flex items-center gap-3">
							<div class="w-16 text-sm text-gray-500">{formatDate(date)}</div>
							<div class="flex-1 flex gap-1">
								<div
									class="h-6 bg-green-500 rounded-l"
									style="width: {(stats.in / maxDailyValue) * 100}%"
									title="In: {stats.in}"
								></div>
								<div
									class="h-6 bg-red-500 rounded-r"
									style="width: {(stats.out / maxDailyValue) * 100}%"
									title="Out: {stats.out}"
								></div>
							</div>
							<div class="w-20 text-right text-sm">
								<span class="text-green-600">+{stats.in}</span>
								<span class="text-gray-400">/</span>
								<span class="text-red-600">-{stats.out}</span>
							</div>
						</div>
					{/each}
				</div>
				<div class="flex gap-4 mt-4 pt-4 border-t border-gray-200">
					<div class="flex items-center gap-2">
						<div class="w-3 h-3 bg-green-500 rounded"></div>
						<span class="text-sm text-gray-600">Stock In</span>
					</div>
					<div class="flex items-center gap-2">
						<div class="w-3 h-3 bg-red-500 rounded"></div>
						<span class="text-sm text-gray-600">Stock Out</span>
					</div>
				</div>
			{/if}
		</div>

		<!-- Category Distribution -->
		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<h2 class="font-semibold text-gray-900 mb-4">Products by Category</h2>
			{#if data.categoryBreakdown.length === 0}
				<p class="text-gray-500 text-center py-8">No categories yet</p>
			{:else}
				<div class="space-y-3">
					{#each data.categoryBreakdown as category}
						{@const percentage =
							data.stats.totalProducts > 0
								? (category.count / data.stats.totalProducts) * 100
								: 0}
						<div>
							<div class="flex justify-between text-sm mb-1">
								<span class="font-medium text-gray-900">{category.name}</span>
								<span class="text-gray-500">{category.count} ({percentage.toFixed(0)}%)</span>
							</div>
							<div class="h-2 bg-gray-100 rounded-full overflow-hidden">
								<div
									class="h-full rounded-full"
									style="width: {percentage}%; background-color: {category.color}"
								></div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Top Products by Value -->
		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<h2 class="font-semibold text-gray-900 mb-4">Top Products by Value</h2>
			{#if data.topByValue.length === 0}
				<p class="text-gray-500 text-center py-8">No products yet</p>
			{:else}
				<div class="space-y-3">
					{#each data.topByValue as product, i}
						<a
							href="/products/{product.id}"
							class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
						>
							<span class="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
								{i + 1}
							</span>
							<div class="flex-1 min-w-0">
								<p class="font-medium text-gray-900 truncate">{product.name}</p>
								<p class="text-sm text-gray-500">{product.quantity} units</p>
							</div>
							<p class="font-medium text-gray-900">{formatCurrency(product.totalValue)}</p>
						</a>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Low Margin Products -->
		<div class="bg-white rounded-xl border border-gray-200 p-6">
			<h2 class="font-semibold text-gray-900 mb-4">Low Margin Products (&lt;20%)</h2>
			{#if data.lowMarginProducts.length === 0}
				<p class="text-gray-500 text-center py-8">No low margin products</p>
			{:else}
				<div class="space-y-3">
					{#each data.lowMarginProducts as product}
						<a
							href="/products/{product.id}"
							class="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition"
						>
							<div class="flex-1 min-w-0">
								<p class="font-medium text-gray-900 truncate">{product.name}</p>
								<p class="text-sm text-gray-500">
									Cost: {formatCurrency(product.cost_price)} | Sell: {formatCurrency(product.price)}
								</p>
							</div>
							<span
								class="px-2 py-1 text-sm font-medium rounded {product.margin < 10
									? 'bg-red-100 text-red-700'
									: 'bg-yellow-100 text-yellow-700'}"
							>
								{product.margin.toFixed(1)}%
							</span>
						</a>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<!-- Alerts Summary -->
	<div class="bg-white rounded-xl border border-gray-200 p-6">
		<h2 class="font-semibold text-gray-900 mb-4">Inventory Alerts</h2>
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="p-4 rounded-lg {data.stats.lowStockCount > 0 ? 'bg-yellow-50' : 'bg-gray-50'}">
				<div class="flex items-center gap-3">
					<div class="w-10 h-10 rounded-full flex items-center justify-center {data.stats.lowStockCount > 0 ? 'bg-yellow-100' : 'bg-gray-100'}">
						<svg class="w-5 h-5 {data.stats.lowStockCount > 0 ? 'text-yellow-600' : 'text-gray-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
						</svg>
					</div>
					<div>
						<p class="text-2xl font-bold {data.stats.lowStockCount > 0 ? 'text-yellow-700' : 'text-gray-400'}">{data.stats.lowStockCount}</p>
						<p class="text-sm text-gray-600">Low Stock Items</p>
					</div>
				</div>
			</div>
			<div class="p-4 rounded-lg bg-gray-50">
				<div class="flex items-center gap-3">
					<div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
						<svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
						</svg>
					</div>
					<div>
						<p class="text-2xl font-bold text-gray-900">{data.stats.totalCategories}</p>
						<p class="text-sm text-gray-600">Categories</p>
					</div>
				</div>
			</div>
			<div class="p-4 rounded-lg bg-gray-50">
				<div class="flex items-center gap-3">
					<div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
						<svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
						</svg>
					</div>
					<div>
						<p class="text-2xl font-bold text-gray-900">{data.stats.totalAdjustments}</p>
						<p class="text-sm text-gray-600">Stock Adjustments</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
