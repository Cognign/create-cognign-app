# {{projectName}}

A modern Next.js application built with TypeScript, Tailwind CSS{{#if includeAuth}}, Clerk authentication{{/if}}{{#if includeDatabase}}, and Drizzle ORM{{/if}}.

## 🚀 Features

- ⚡ **Next.js 15** - Latest React framework with App Router
- 🎨 **Tailwind CSS v4** - Utility-first CSS framework
- 🔷 **TypeScript** - End-to-end type safety
- 🎭 **shadcn/ui** - Beautiful and accessible UI components{{#if includeAuth}}
- 🔐 **Clerk** - Complete authentication solution{{/if}}{{#if includeDatabase}}
- 🗄️ **Drizzle ORM** - Type-safe database ORM
- 🔄 **React Query** - Server state management{{/if}}
- 🎯 **Zustand** - Lightweight state management
- 🌙 **Dark Mode** - Built-in theme switching
- 📱 **Responsive** - Mobile-first design

## 🛠️ Tech Stack

- **Framework:** Next.js 15
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **UI Components:** shadcn/ui + Radix UI{{#if includeAuth}}
- **Authentication:** Clerk{{/if}}{{#if includeDatabase}}
- **Database:** {{#if_eq database "postgresql"}}PostgreSQL{{/if_eq}}{{#if_eq database "mysql"}}MySQL{{/if_eq}}{{#if_eq database "sqlite"}}SQLite{{/if_eq}}
- **ORM:** Drizzle ORM
- **State Management:** React Query + Zustand{{/if}}
- **Form Handling:** React Hook Form + Zod
- **Package Manager:** {{packageManager}}

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ 
- {{#if_eq packageManager "npm"}}npm{{/if_eq}}{{#if_eq packageManager "yarn"}}Yarn{{/if_eq}}{{#if_eq packageManager "pnpm"}}pnpm{{/if_eq}}{{#if_eq packageManager "bun"}}bun{{/if_eq}}{{#if includeDatabase}}
- {{#if_eq database "postgresql"}}PostgreSQL{{/if_eq}}{{#if_eq database "mysql"}}MySQL{{/if_eq}}{{#unless_eq database "sqlite"}}Database server{{/unless_eq}}{{/if}}

### Installation

1. **Clone and install dependencies:**
   ```bash
   {{pmInstall}}
   ```

2. **Environment setup:**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables in `.env.local`:{{#if includeAuth}}
   - Get Clerk keys from [Clerk Dashboard](https://dashboard.clerk.com){{/if}}{{#if includeDatabase}}
   - Set up your database connection{{/if}}

{{#if includeDatabase}}3. **Database setup:**
   ```bash
   {{pmRun}} db:push
   ```
   
   Optional - Open Drizzle Studio:
   ```bash
   {{pmRun}} db:studio
   ```

{{/if}}{{#if includeDatabase}}4{{else}}3{{/if}}. **Start development server:**
   ```bash
   {{pmRun}} dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
{{projectName}}/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth route group{{#if includeExamples}}
│   │   ├── (protected)/       # Protected routes{{/if}}
│   │   ├── api/               # API routes{{#if includeAuth}}
│   │   │   └── webhooks/      # Clerk webhooks{{/if}}
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── ui/               # shadcn/ui components{{#if includeAuth}}
│   │   ├── auth/             # Auth components{{/if}}
│   │   ├── layout/           # Layout components{{#if includeExamples}}
│   │   └── todos/            # Example components{{/if}}
│   ├── lib/                  # Utility functions
│   │   ├── api/              # API utilities{{#if includeAuth}}
│   │   ├── auth/             # Auth utilities{{/if}}{{#if includeDatabase}}
│   │   ├── db/               # Database config
│   │   ├── hooks/            # Custom hooks{{/if}}
│   │   ├── store/            # Zustand stores
│   │   ├── validations/      # Zod schemas
│   │   └── utils.ts          # General utilities
│   └── types/                # Type definitions
{{#if includeDatabase}}├── drizzle.config.ts         # Drizzle configuration{{/if}}
├── components.json           # shadcn/ui config
├── tailwind.config.js        # Tailwind config
└── tsconfig.json            # TypeScript config
```

## 🔧 Available Scripts

- `{{pmRun}} dev` - Start development server
- `{{pmRun}} build` - Build for production
- `{{pmRun}} start` - Start production server
- `{{pmRun}} lint` - Run ESLint
- `{{pmRun}} type-check` - Run TypeScript checks{{#if includeDatabase}}
- `{{pmRun}} db:push` - Push database schema
- `{{pmRun}} db:generate` - Generate migrations
- `{{pmRun}} db:studio` - Open Drizzle Studio{{/if}}

{{#if includeAuth}}## 🔐 Authentication

This project uses [Clerk](https://clerk.com) for authentication:

1. Sign up at [clerk.com](https://clerk.com)
2. Create a new application
3. Copy your keys to `.env.local`
4. Configure your sign-in/sign-up pages

{{/if}}{{#if includeDatabase}}## 🗄️ Database

{{#if_eq database "postgresql"}}### PostgreSQL Setup

1. Install PostgreSQL
2. Create a database
3. Update `DATABASE_URL` in `.env.local`
4. Run `{{pmRun}} db:push`

{{/if_eq}}{{#if_eq database "mysql"}}### MySQL Setup

1. Install MySQL
2. Create a database  
3. Update `DATABASE_URL` in `.env.local`
4. Run `{{pmRun}} db:push`

{{/if_eq}}{{#if_eq database "sqlite"}}### SQLite Setup

SQLite database will be created automatically when you run:
```bash
{{pmRun}} db:push
```

{{/if_eq}}{{/if}}## 🎨 Customization

### Adding Components

```bash
npx shadcn-ui@latest add [component-name]
```

### Theme Customization

Edit `src/app/globals.css` to customize colors and design tokens.

### Adding Pages

Create new pages in `src/app/` following the App Router conventions.

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com){{#if includeAuth}}
- [Clerk Documentation](https://clerk.com/docs){{/if}}{{#if includeDatabase}}
- [Drizzle ORM Documentation](https://orm.drizzle.team)
- [React Query Documentation](https://tanstack.com/query){{/if}}

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy!

### Other Platforms

This app can be deployed to any platform that supports Node.js:
- Netlify
- Railway
- Render
- AWS
- Google Cloud

## 📄 License

This project is licensed under the MIT License.

---

Built with ❤️ using [create-cognign-app](https://github.com/your-username/create-cognign-app)
