# Stock Manager

A modern inventory management web application built with SvelteKit, TailwindCSS, and SQLite.

## Features

- **Product Management**: Add, edit, and delete products with full CRUD operations
- **Categories & Tags**: Organize products with categories and custom tags
- **Stock Tracking**: Track stock in/out movements and adjustments with full history
- **Low Stock Alerts**: Get notified when products fall below minimum thresholds
- **Search & Filtering**: Find products by name, SKU, category, or tags
- **Reports & Analytics**: View inventory value, stock movements, and category breakdowns
- **Multi-user Support**: User authentication with role-based access (admin/user)

## Tech Stack

- **Framework**: SvelteKit
- **Styling**: TailwindCSS
- **Database**: SQLite (via better-sqlite3)
- **Authentication**: Session-based with bcrypt password hashing

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### First User

The first user to register will automatically become an admin.

## Project Structure

```
src/
├── lib/
│   ├── server/        # Server-side code (database, auth)
│   └── types.ts       # TypeScript type definitions
├── routes/
│   ├── (app)/         # Authenticated routes
│   │   ├── dashboard/ # Dashboard with stats
│   │   ├── products/  # Product management
│   │   ├── categories/# Category management
│   │   └── reports/   # Analytics & reports
│   ├── login/         # Login page
│   ├── register/      # Registration page
│   └── logout/        # Logout handler
└── app.css            # Global styles
```

## Building for Production

```bash
npm run build
npm run preview
```

## License

MIT
