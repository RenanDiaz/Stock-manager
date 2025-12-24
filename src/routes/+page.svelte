<script lang="ts">
	let { data } = $props();
</script>

<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
	<header class="p-6">
		<div class="max-w-7xl mx-auto flex justify-between items-center">
			<h1 class="text-2xl font-bold text-gray-900">Stock Manager</h1>
			<div class="space-x-4">
				{#if data.user}
					<a href="/dashboard" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
						Go to Dashboard
					</a>
				{:else}
					<a href="/login" class="px-4 py-2 text-gray-700 hover:text-gray-900 transition">
						Login
					</a>
					<a href="/register" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
						Get Started
					</a>
				{/if}
			</div>
		</div>
	</header>

	<main class="flex-1 flex items-center justify-center px-6">
		<div class="max-w-4xl text-center">
			<h2 class="text-5xl font-bold text-gray-900 mb-6">
				Simple Inventory Management
			</h2>
			<p class="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
				Track your products, manage stock levels, get low-stock alerts, and view reports.
				Everything you need to keep your inventory organized.
			</p>
			<div class="flex flex-wrap justify-center gap-4">
				{#if data.user}
					<a href="/dashboard" class="px-8 py-3 bg-blue-600 text-white text-lg rounded-lg hover:bg-blue-700 transition">
						Open Dashboard
					</a>
				{:else}
					<a href="/register" class="px-8 py-3 bg-blue-600 text-white text-lg rounded-lg hover:bg-blue-700 transition">
						Start Free
					</a>
					<a href="/login" class="px-8 py-3 border border-gray-300 text-gray-700 text-lg rounded-lg hover:border-gray-400 transition">
						Sign In
					</a>
				{/if}
			</div>
		</div>
	</main>

	<section class="py-16 bg-white">
		<div class="max-w-7xl mx-auto px-6">
			<h3 class="text-2xl font-bold text-center text-gray-900 mb-12">Features</h3>
			<div class="grid md:grid-cols-3 gap-8">
				<div class="text-center">
					<div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
						<svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
						</svg>
					</div>
					<h4 class="font-semibold text-gray-900 mb-2">Product Management</h4>
					<p class="text-gray-600">Add, edit, and organize products with categories and tags.</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
						<svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
						</svg>
					</div>
					<h4 class="font-semibold text-gray-900 mb-2">Low Stock Alerts</h4>
					<p class="text-gray-600">Get notified when products are running low.</p>
				</div>
				<div class="text-center">
					<div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
						<svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
						</svg>
					</div>
					<h4 class="font-semibold text-gray-900 mb-2">Reports & Analytics</h4>
					<p class="text-gray-600">View inventory value, stock movements, and trends.</p>
				</div>
			</div>
		</div>
	</section>

	<footer class="py-6 text-center text-gray-500 text-sm">
		Stock Manager &copy; {new Date().getFullYear()}
	</footer>
</div>
