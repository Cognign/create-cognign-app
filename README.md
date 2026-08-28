# create-cognign-app

A CLI tool to create modern Next.js applications with TypeScript, Tailwind CSS, Clerk authentication, Drizzle ORM, and more.

## 🚀 Quick Start

```bash
npx create-cognign-app my-awesome-app
```

## ✨ Features

- 🎯 **Interactive Setup** - Guided project configuration
- ⚡ **Next.js 15** - Latest React framework with App Router
- 🎨 **Tailwind CSS v4** - Utility-first CSS framework
- 🔷 **TypeScript** - End-to-end type safety
- 🎭 **shadcn/ui** - Beautiful and accessible UI components
- 🔐 **Clerk** - Complete authentication solution (optional)
- 🗄️ **Drizzle ORM** - Type-safe database ORM (optional)
- 🔄 **React Query** - Server state management
- 🎯 **Zustand** - Lightweight client state management
- 🌙 **Dark Mode** - Built-in theme switching
- 📱 **Responsive** - Mobile-first design
- 🛡️ **Error Boundaries** - Robust error handling
- ⚡ **Loading States** - Smooth UX with proper loading states

## 📋 Usage

### Basic Usage

```bash
# Create a new project
npx create-cognign-app my-project

# Create with specific options
npx create-cognign-app my-project --template default --package-manager pnpm

# Non-interactive mode
npx create-cognign-app my-project --no-interactive --skip-install
```

### Available Options

```bash
Options:
  -V, --version                    output the version number
  -t, --template <template>        template to use (default: "default")
  --skip-install                  skip dependency installation
  --skip-git                      skip git initialization
  --package-manager <pm>          package manager to use (npm, yarn, pnpm, bun)
  --include-auth                  include authentication with Clerk (use --no-include-auth to disable)
  --include-database              include database setup with Drizzle ORM (use --no-include-database to disable)
  --include-examples              include example components and pages (use --no-include-examples to disable)
  --no-interactive                disable interactive prompts
  --overwrite                     overwrite target directory if it exists and is not empty
  -h, --help                      display help for command

Commands:
  list-templates                  list available templates
```

### Interactive Mode

When you run the CLI without the `--no-interactive` flag, you'll be prompted to configure your project:

```
🔧 Let's configure your project:

? Which template would you like to use?
  ❯ Default - Full-featured app (Next.js + TypeScript + Tailwind + Clerk + Drizzle)
    Minimal - Basic setup (Next.js + TypeScript + Tailwind)

? Which package manager would you like to use?
  ❯ npm
    yarn  
    pnpm

? Include authentication with Clerk? (Y/n)
? Include database setup with Drizzle ORM? (Y/n)
? Which database would you like to use?
  ❯ PostgreSQL (recommended)
    MySQL
    SQLite

? Include example components and pages? (Y/n)
? Initialize a git repository? (Y/n)
? Install dependencies now? (Y/n)
```

## 🎯 Templates

### Default Template

Full-featured modern Next.js application with:

- ✅ Next.js 15 with App Router
- ✅ TypeScript configuration
- ✅ Tailwind CSS v4 with custom design system
- ✅ shadcn/ui components
- ✅ Clerk authentication (optional)
- ✅ Drizzle ORM with PostgreSQL/MySQL/SQLite (optional)
- ✅ React Query for server state
- ✅ Zustand for client state
- ✅ React Hook Form with Zod validation
- ✅ Dark mode support
- ✅ Error boundaries and loading states
- ✅ Environment validation
- ✅ ESLint and TypeScript configuration
- ✅ Example components and pages

### Minimal Template (Coming Soon)

Basic Next.js setup with:

- ✅ Next.js 15 with App Router
- ✅ TypeScript configuration  
- ✅ Tailwind CSS v4
- ✅ shadcn/ui components
- ✅ Dark mode support
- ✅ Basic project structure

## 🛠️ What Gets Created

```
my-project/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth route group
│   │   ├── (protected)/       # Protected routes
│   │   ├── api/               # API routes
│   │   │   ├── todos/         # Example API
│   │   │   └── webhooks/      # Clerk webhooks
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   ├── loading.tsx        # Global loading
│   │   ├── error.tsx          # Global error boundary
│   │   ├── not-found.tsx      # 404 page
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── auth/             # Auth components
│   │   ├── layout/           # Layout components
│   │   ├── providers/        # Context providers
│   │   └── todos/            # Example components
│   ├── lib/                  # Utility functions
│   │   ├── api/              # API utilities
│   │   ├── config/           # Configuration
│   │   ├── db/               # Database config
│   │   ├── hooks/            # Custom hooks
│   │   ├── store/            # Zustand stores
│   │   ├── validations/      # Zod schemas
│   │   └── utils.ts          # General utilities
│   └── types/                # Type definitions
├── .env.example              # Environment template
├── .env.local                # Local environment
├── .gitignore                # Git ignore rules
├── components.json           # shadcn/ui config
├── drizzle.config.ts         # Drizzle configuration
├── eslint.config.mjs         # ESLint config
├── next.config.ts            # Next.js config
├── package.json              # Dependencies and scripts
├── postcss.config.mjs        # PostCSS config
├── tailwind.config.js        # Tailwind config
├── tsconfig.json             # TypeScript config
└── README.md                 # Project documentation
```

## 🔧 Post-Creation Steps

After creating your project:

1. **Navigate to your project:**
   ```bash
   cd my-project
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your actual values
   ```

3. **If you included authentication:**
   - Sign up at [clerk.com](https://clerk.com)
   - Create a new application
   - Copy your keys to `.env.local`

4. **If you included database:**
   - Set up your database
   - Update `DATABASE_URL` in `.env.local`
   - Run database setup:
     ```bash
     npm run db:push
     ```

5. **Start development:**
   ```bash
   npm run dev
   ```

## 🎨 Customization

### Adding UI Components

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add form
```

### Database Schema Changes

1. Edit `src/lib/db/schema.ts`
2. Generate migration:
   ```bash
   npm run db:generate
   ```
3. Apply changes:
   ```bash
   npm run db:push
   ```

### Adding New Pages

Create files in `src/app/` following Next.js App Router conventions:

```
src/app/
├── about/
│   └── page.tsx              # /about
├── blog/
│   ├── page.tsx              # /blog
│   └── [slug]/
│       └── page.tsx          # /blog/[slug]
└── dashboard/
    ├── layout.tsx            # Dashboard layout
    ├── page.tsx              # /dashboard
    └── settings/
        └── page.tsx          # /dashboard/settings
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy!

### Environment Variables for Production

```bash
# Required for Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
CLERK_WEBHOOK_SECRET=whsec_...

# Required for Database
DATABASE_URL=postgresql://...

# App Configuration
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/create-cognign-app.git
   cd create-cognign-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Test the CLI locally:
   ```bash
   node bin/cli.js test-project
   ```

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org) - The React framework
- [Tailwind CSS](https://tailwindcss.com) - Utility-first CSS
- [shadcn/ui](https://ui.shadcn.com) - Beautiful components
- [Clerk](https://clerk.com) - Authentication platform
- [Drizzle ORM](https://orm.drizzle.team) - TypeScript ORM
- [React Query](https://tanstack.com/query) - Data fetching library

---

**Happy coding! 🚀**
