# Architecture Rules for the project

## Table of Contents
1. [Tech Stack Overview](#tech-stack-overview)
2. [Project Structure](#project-structure)
3. [Architecture Patterns](#architecture-patterns)
4. [Data Flow](#data-flow)
5. [Authentication with Clerk](#authentication-with-clerk)
6. [Component Rules](#component-rules)
7. [State Management](#state-management)
8. [Database & Schema](#database--schema)
9. [API Layer](#api-layer)
10. [Form Handling](#form-handling)
11. [Styling Guidelines](#styling-guidelines)
12. [Naming Conventions](#naming-conventions)
13. [Best Practices](#best-practices)

## Tech Stack Overview

### Core Technologies
- **Next.js 15** - React framework with App Router (SSR, SSG, API routes)
- **TypeScript** - End-to-end type safety
- **Tailwind CSS v4** - Utility-first CSS framework with JIT compilation
- **shadcn/ui** - Headless component library built on Radix UI + Tailwind
- **Clerk** - Authentication and user management platform
- **React Query (TanStack Query v5)** - Server state management with caching
- **React Hook Form** - Performant form handling with minimal re-renders
- **Drizzle ORM** - Type-safe database ORM with SQL-like syntax
- **PostgreSQL** - Production-ready relational database
- **Zod** - Schema validation for runtime type safety
- **Zustand** - Lightweight client state management

### Architecture Philosophy
This stack emphasizes **end-to-end type safety**, drawing inspiration from the T3 Stack principles:
- Type-safe data fetching (React Query + Drizzle + Zod)
- Server-first approach with Next.js App Router
- Minimal client-side state (prefer server state)
- Performance-oriented with built-in caching strategies

## Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Route groups
│   │   ├── sign-in/
│   │   │   └── [[...sign-in]]/
│   │   │       └── page.tsx
│   │   └── sign-up/
│   │       └── [[...sign-up]]/
│   │           └── page.tsx
│   ├── (protected)/              # Protected routes
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── loading.tsx
│   │   │   └── error.tsx
│   │   └── profile/
│   │       └── page.tsx
│   ├── api/                      # API routes
│   │   ├── webhooks/
│   │   │   └── clerk/
│   │   │       └── route.ts
│   │   ├── users/
│   │   └── posts/
│   ├── globals.css
│   ├── layout.tsx                # Root layout with ClerkProvider
│   └── page.tsx
├── components/                   # Reusable UI components
│   ├── ui/                      # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   └── ...
│   ├── auth/                    # Auth-related components
│   │   ├── SignInButton.tsx
│   │   ├── SignOutButton.tsx
│   │   ├── UserProfile.tsx
│   │   └── ProtectedRoute.tsx
│   ├── forms/                   # Form components (non-auth)
│   │   └── user/
│   ├── layout/                  # Layout components
│   │   ├── header.tsx
│   │   ├── sidebar.tsx
│   │   └── footer.tsx
│   └── features/                # Feature-specific components
│       ├── dashboard/
│       └── profile/
├── lib/                         # Utility functions and configurations
│   ├── db/                      # Database configuration
│   │   ├── index.ts
│   │   ├── schema.ts
│   │   └── migrations/
│   ├── api/                     # API utilities
│   │   ├── client.ts
│   │   └── queries.ts
│   ├── auth/                    # Clerk utilities
│   │   ├── config.ts
│   │   └── utils.ts
│   ├── validations/             # Zod schemas
│   │   ├── user.ts
│   │   └── post.ts
│   ├── store/                   # Zustand stores
│   │   ├── ui.ts
│   │   └── index.ts
│   ├── hooks/                   # Custom hooks
│   │   ├── use-user.ts
│   │   └── use-local-storage.ts
│   ├── utils.ts                 # General utilities
│   └── constants.ts             # App constants
├── types/                       # Type definitions
│   ├── user.ts
│   └── global.ts
└── middleware.ts                # Next.js middleware with Clerk
```

## Architecture Patterns

### 1. Layered Architecture

```
┌─────────────────────────────────────┐
│         Presentation Layer          │  ← shadcn/ui + Tailwind v4
│       (Pages, Components, UI)       │    React Hook Form + Zod
├─────────────────────────────────────┤
│        Authentication Layer         │  ← Clerk (spans all layers)
│      (Auth Guards, Sessions)        │
├─────────────────────────────────────┤
│       State Management Layer        │  ← Zustand (client state)
│    (Client State, UI State)         │    React Query (server state)
├─────────────────────────────────────┤
│          API/Business Layer         │  ← Next.js Server Actions
│   (Server Actions, API Routes)      │    Zod validation
├─────────────────────────────────────┤
│           Data Access Layer         │  ← Drizzle ORM
│      (ORM, Query Builder)           │    Type-safe queries
├─────────────────────────────────────┤
│           Database Layer            │  ← PostgreSQL
│        (Persistent Storage)         │    ACID compliance
└─────────────────────────────────────┘
```

### 2. Component Architecture

```
┌─────────────────────────────────────┐
│              App Router             │  ← Route Groups & Layouts
│         (File-based Routing)        │    Server/Client Components
├─────────────────────────────────────┤
│            Page Components          │  ← Data Fetching & Composition
│         (Server Components)         │    Suspense Boundaries
├─────────────────────────────────────┤
│           Feature Components        │  ← Domain-Specific Logic
│        (Business Logic Layer)       │    Custom Hooks
├─────────────────────────────────────┤
│           Layout Components         │  ← Structural Components
│         (Headers, Sidebars)         │    Navigation & Chrome
├─────────────────────────────────────┤
│             UI Components           │  ← shadcn/ui Primitives
│          (Design System)            │    Headless & Accessible
└─────────────────────────────────────┘
```

### 3. Data Flow Architecture

```
[Client Browser]                    [Next.js Server]                [Database]
┌─────────────────┐                ┌─────────────────┐             ┌─────────────────┐
│  UI Components  │                │  Server Actions │             │   PostgreSQL    │
│                 │◄──────────────►│                 │◄───────────►│                 │
│  React Query    │   HTTP/RSC     │  API Routes     │   Drizzle   │   Tables        │
│                 │                │                 │    ORM      │                 │
│  Zustand Stores │                │  Zod Validation │             │   Indexes       │
└─────────────────┘                └─────────────────┘             └─────────────────┘
        ▲                                   ▲                              ▲
        │                                   │                              │
        ▼                                   ▼                              ▼
┌─────────────────┐                ┌─────────────────┐             ┌─────────────────┐
│  Clerk Auth     │◄──────────────►│  Auth Middleware│             │   Migrations    │
│                 │   Sessions     │                 │             │                 │
│  User Context   │                │  Route Guards   │             │   Schema        │
└─────────────────┘                └─────────────────┘             └─────────────────┘
```

## Data Flow

### 1. Request Flow (T3 Stack Inspired)
```
User Interaction → UI Component → React Hook Form (Zod validation) → 
Server Action (Clerk auth) → Drizzle ORM → PostgreSQL → 
Response → React Query Cache → UI Update
```

### 2. Authentication Flow
```
User Action → Clerk Widget → JWT Token → Middleware Check → 
Protected Route/API → User Context → Database Query → Authorized Response
```

### 3. State Management Flow
```
Authentication: Clerk Context ↔ Components (useUser, useAuth)
Server State: React Query ↔ Server Actions ↔ Database
Client State: Zustand ↔ Components (UI state, preferences)
Form State: React Hook Form ↔ Form Components (local validation)
```

### 4. Error Handling Flow
```
Error Source → Error Boundary → Toast/UI Feedback
             ↓
Server Errors → Zod Validation → Type-safe Error Response
             ↓
Client Errors → React Query → Retry Logic + Cache Invalidation
             ↓
Auth Errors → Clerk → Redirect to Sign-in
```

## Authentication with Clerk

### 1. Initial Setup

#### Environment Variables
```bash
# .env.local
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

#### Root Layout Setup
```typescript
// app/layout.tsx
import { ClerkProvider } from '@clerk/nextjs';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={inter.className}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
```

#### Middleware Configuration
```typescript
// middleware.ts
import { authMiddleware } from '@clerk/nextjs';

export default authMiddleware({
  // Routes that can be accessed while signed out
  publicRoutes: ['/'],
  // Routes that can always be accessed, and have
  // no authentication information
  ignoredRoutes: ['/api/webhooks/clerk'],
});

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
```

### 2. Authentication Pages

#### Sign In Page
```typescript
// app/(auth)/sign-in/[[...sign-in]]/page.tsx
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignIn />
    </div>
  );
}
```

#### Sign Up Page
```typescript
// app/(auth)/sign-up/[[...sign-up]]/page.tsx
import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <SignUp />
    </div>
  );
}
```

### 3. Protected Routes

#### Protected Layout
```typescript
// app/(protected)/layout.tsx
import { auth } from '@clerk/nextjs';
import { redirect } from 'next/navigation';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = auth();

  if (!userId) {
    redirect('/sign-in');
  }

  return <>{children}</>;
}
```

#### Protected Page Example
```typescript
// app/(protected)/dashboard/page.tsx
import { currentUser } from '@clerk/nextjs';

export default async function DashboardPage() {
  const user = await currentUser();

  return (
    <div>
      <h1>Welcome, {user?.firstName}!</h1>
      {/* Dashboard content */}
    </div>
  );
}
```

### 4. Client-Side Authentication

#### Auth Components
```typescript
// components/auth/SignInButton.tsx
import { SignInButton as ClerkSignInButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';

export function SignInButton() {
  return (
    <ClerkSignInButton>
      <Button>Sign In</Button>
    </ClerkSignInButton>
  );
}

// components/auth/SignOutButton.tsx
import { SignOutButton as ClerkSignOutButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';

export function SignOutButton() {
  return (
    <ClerkSignOutButton>
      <Button variant="outline">Sign Out</Button>
    </ClerkSignOutButton>
  );
}

// components/auth/UserProfile.tsx
import { UserButton } from '@clerk/nextjs';

export function UserProfile() {
  return <UserButton afterSignOutUrl="/" />;
}
```

#### Using Authentication in Components
```typescript
// components/layout/Header.tsx
import { useUser } from '@clerk/nextjs';
import { SignInButton } from '@/components/auth/SignInButton';
import { UserProfile } from '@/components/auth/UserProfile';

export function Header() {
  const { isSignedIn, user, isLoaded } = useUser();

  if (!isLoaded) {
    return <div>Loading...</div>;
  }

  return (
    <header className="flex items-center justify-between p-4">
      <h1>My App</h1>
      <div className="flex items-center gap-4">
        {isSignedIn ? (
          <>
            <span>Hello, {user.firstName}!</span>
            <UserProfile />
          </>
        ) : (
          <SignInButton />
        )}
      </div>
    </header>
  );
}
```

### 5. Database Integration

#### User Schema with Clerk
```typescript
// lib/db/schema.ts
import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(), // This will be Clerk's user ID
  clerkId: text('clerk_id').notNull().unique(),
  email: text('email').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const posts = pgTable('posts', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  content: text('content'),
  authorId: text('author_id').references(() => users.id),
  published: boolean('published').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

#### Clerk Webhooks for User Sync
```typescript
// app/api/webhooks/clerk/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: NextRequest) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!WEBHOOK_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET to .env.local');
  }

  // Get the headers
  const headerPayload = headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400,
    });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);

  let evt;

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    });
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400,
    });
  }

  const { id } = evt.data;
  const eventType = evt.type;

  if (eventType === 'user.created') {
    const { email_addresses, first_name, last_name, image_url } = evt.data;

    await db.insert(users).values({
      id,
      clerkId: id,
      email: email_addresses[0].email_address,
      firstName: first_name,
      lastName: last_name,
      imageUrl: image_url,
    });
  }

  if (eventType === 'user.updated') {
    const { email_addresses, first_name, last_name, image_url } = evt.data;

    await db
      .update(users)
      .set({
        email: email_addresses[0].email_address,
        firstName: first_name,
        lastName: last_name,
        imageUrl: image_url,
        updatedAt: new Date(),
      })
      .where(eq(users.clerkId, id));
  }

  if (eventType === 'user.deleted') {
    await db.delete(users).where(eq(users.clerkId, id));
  }

  return NextResponse.json({ message: 'Success' });
}
```

### 6. API Route Protection

#### Protected API Routes
```typescript
// app/api/users/route.ts
import { auth } from '@clerk/nextjs';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const { userId } = auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, userId))
      .limit(1);

    if (!user[0]) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user[0]);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}
```

### 7. Custom Hooks for User Data

```typescript
// lib/hooks/use-user.ts
import { useUser as useClerkUser } from '@clerk/nextjs';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export function useUser() {
  const { user: clerkUser, isLoaded, isSignedIn } = useClerkUser();

  const { data: dbUser, isLoading: isDbUserLoading } = useQuery({
    queryKey: ['user', clerkUser?.id],
    queryFn: () => apiClient.get('/api/users'),
    enabled: !!clerkUser?.id && isSignedIn,
  });

  return {
    clerkUser,
    dbUser,
    isLoaded,
    isSignedIn,
    isLoading: !isLoaded || isDbUserLoading,
  };
}
```

## Component Rules

#### 1. Component Types and Usage Rules

##### Server Components (Default - Next.js 15)
- **Purpose**: Data fetching, static content, SEO-friendly pages
- **Rule**: Use by default; only add `'use client'` when necessary
- **Best For**: Page layouts, data fetching, server-side logic

```typescript
// ✅ Server Component with auth
import { auth } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';

export default async function DashboardPage() {
  const { userId } = auth();
  
  if (!userId) {
    redirect('/sign-in');
  }
  
  // Server-side data fetching
  const data = await db.select().from(users).where(eq(users.clerkId, userId));
  
  return <DashboardView data={data} />;
}
```

##### Client Components (Selective Use)
- **Purpose**: Interactivity, hooks, event handlers, browser APIs
- **Rule**: Mark with `'use client'` only when needed
- **Best For**: Forms, interactive UI, state management

```typescript
// ✅ Client Component with auth
'use client';
import { useUser } from '@clerk/nextjs';
import { useState } from 'react';

export default function InteractiveComponent() {
  const { isSignedIn, isLoaded, user } = useUser();
  const [count, setCount] = useState(0);
  
  if (!isLoaded) return <div>Loading...</div>;
  if (!isSignedIn) return <div>Please sign in</div>;
  
  return (
    <div>
      <p>Welcome, {user.firstName}!</p>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count}
      </button>
    </div>
  );
}
```

#### 2. Component Composition Rules

##### Props Interface (Required)
```typescript
// ✅ Always define props interface with Zod inference
import { z } from 'zod';

const UserCardPropsSchema = z.object({
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email(),
  }),
  onEdit: z.function().args(z.string()).returns(z.void()),
  className: z.string().optional(),
});

type UserCardProps = z.infer<typeof UserCardPropsSchema>;

export default function UserCard({ user, onEdit, className }: UserCardProps) {
  return (
    <div className={cn('border rounded-lg p-4', className)}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
      <button onClick={() => onEdit(user.id)}>Edit</button>
    </div>
  );
}
```

##### Suspense Boundaries (Required)
```typescript
// ✅ Always wrap async components with Suspense
import { Suspense } from 'react';

export default function PageLayout() {
  return (
    <div>
      <header>Header Content</header>
      <main>
        <Suspense fallback={<div>Loading users...</div>}>
          <UserList />
        </Suspense>
        <Suspense fallback={<div>Loading posts...</div>}>
          <PostList />
        </Suspense>
      </main>
    </div>
  );
}
```

#### 3. Feature Component Organization

##### Feature-Specific Components
```typescript
// components/features/dashboard/MetricsCard.tsx
'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';

interface MetricsCardProps {
  title: string;
  metric: 'users' | 'posts' | 'revenue';
}

export function MetricsCard({ title, metric }: MetricsCardProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['metrics', metric],
    queryFn: () => fetchMetric(metric),
  });

  if (isLoading) return <Card><CardContent>Loading...</CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{data?.value}</div>
        <p className="text-xs text-muted-foreground">
          +{data?.change}% from last month
        </p>
      </CardContent>
    </Card>
  );
}
```

#### 4. shadcn/ui Integration Rules

##### Never Modify shadcn Components
```typescript
// ❌ Never modify shadcn components directly
// components/ui/button.tsx - DON'T EDIT

// ✅ Create wrapper components instead
// components/common/LoadingButton.tsx
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface LoadingButtonProps extends React.ComponentProps<typeof Button> {
  loading?: boolean;
}

export function LoadingButton({ loading, children, ...props }: LoadingButtonProps) {
  return (
    <Button disabled={loading} {...props}>
      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </Button>
  );
}
```

##### Component Variants with CVA (Class Variance Authority)
```typescript
// components/common/Alert.tsx
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const alertVariants = cva(
  'relative w-full rounded-lg border p-4',
  {
    variants: {
      variant: {
        default: 'bg-background text-foreground',
        destructive: 'border-destructive/50 text-destructive dark:border-destructive',
        success: 'border-green-500/50 text-green-700 bg-green-50',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'success';
}

export function Alert({ className, variant, ...props }: AlertProps) {
  return (
    <div
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}
```

## State Management

### 1. React Query Rules

#### Query Organization
```typescript
// lib/api/queries.ts
export const userQueries = {
  all: ['users'] as const,
  lists: () => [...userQueries.all, 'list'] as const,
  list: (filters: string) => [...userQueries.lists(), { filters }] as const,
  details: () => [...userQueries.all, 'detail'] as const,
  detail: (id: string) => [...userQueries.details(), id] as const,
};
```

#### Query Hooks (Updated with Auth)
```typescript
// lib/hooks/use-users.ts
import { useAuth } from '@clerk/nextjs';

export function useUsers(filters?: UserFilters) {
  const { getToken } = useAuth();
  
  return useQuery({
    queryKey: userQueries.list(filters),
    queryFn: async () => {
      const token = await getToken();
      return fetchUsers(filters, token);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUser(id: string) {
  const { getToken } = useAuth();
  
  return useQuery({
    queryKey: userQueries.detail(id),
    queryFn: async () => {
      const token = await getToken();
      return fetchUser(id, token);
    },
    enabled: !!id,
  });
}
```

#### Mutation Rules
```typescript
export function useCreateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userQueries.lists() });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
```

### 2. Zustand Rules

#### Store Structure (Updated for Clerk)
```typescript
// lib/store/ui.ts - UI state only (no auth state)
interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  theme: 'light',
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setTheme: (theme) => set({ theme }),
}));
```

#### Store Usage Rules (Updated)
- **Use for**: UI state, temporary client data, preferences
- **Don't use for**: Auth state (use Clerk), server state (use React Query), form state (use React Hook Form)
- **Auth State**: Always use Clerk's `useUser()` hook instead of Zustand
- **Naming**: `use[Feature]Store`

## Database & Schema

### 1. Drizzle Schema Rules

#### Schema Organization
```typescript
// lib/db/schema.ts
import { pgTable, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const posts = pgTable('posts', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  content: text('content'),
  authorId: text('author_id').references(() => users.id),
  published: boolean('published').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

#### Relations
```typescript
// lib/db/schema.ts
import { relations } from 'drizzle-orm';

export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
}));

export const postsRelations = relations(posts, ({ one }) => ({
  author: one(users, { fields: [posts.authorId], references: [users.id] }),
}));
```

### 2. Database Connection
```typescript
// lib/db/index.ts
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
export const db = drizzle(client, { schema });
```

### 3. Migration Rules
- **Location**: `lib/db/migrations/`
- **Naming**: `YYYY-MM-DD-HH-mm-description.sql`
- **Always**: Test migrations in development first
- **Never**: Edit existing migrations

## API Layer

### 1. API Route Structure
```typescript
// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { createUserSchema } from '@/lib/validations/user';

export async function GET() {
  try {
    const allUsers = await db.select().from(users);
    return NextResponse.json(allUsers);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createUserSchema.parse(body);
    
    const newUser = await db.insert(users).values(validatedData).returning();
    return NextResponse.json(newUser[0], { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
```

### 2. API Client
```typescript
// lib/api/client.ts
class ApiClient {
  private baseUrl = '/api';

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`);
    if (!response.ok) throw new Error('Request failed');
    return response.json();
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Request failed');
    return response.json();
  }
}

export const apiClient = new ApiClient();
```

## Form Handling

### 1. React Hook Form Rules

#### Form Component Structure
```typescript
// components/forms/auth/LoginForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth';

export default function LoginForm() {
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { handleSubmit, formState: { errors, isSubmitting } } = form;

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginMutation.mutateAsync(data);
    } catch (error) {
      // Handle error
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Form fields */}
    </form>
  );
}
```

#### Form Validation with Zod
```typescript
// lib/validations/auth.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});
```

## Styling Guidelines

### 1. Tailwind CSS v4 Rules

#### Installation and Configuration
```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

#### Class Organization Rules
```typescript
// ✅ Good - Logical grouping and readable
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md border border-gray-200">
  <h2 className="text-lg font-semibold text-gray-900">Dashboard</h2>
  <Button variant="outline" size="sm" className="ml-auto">
    Action
  </Button>
</div>

// ❌ Bad - Random order, hard to read
<div className="shadow-md bg-white border-gray-200 border rounded-lg justify-between items-center flex p-4">
```

#### Responsive Design Rules
```typescript
// ✅ Mobile-first approach
<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
  {/* Cards */}
</div>

// ✅ Consistent breakpoints
<div className="px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16">
  {/* Content */}
</div>
```

#### Custom Component Styling
```typescript
// ✅ Use CSS variables for themes
// app/globals.css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... dark theme variables */
  }
}

@layer components {
  .btn-primary {
    @apply bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md font-medium transition-colors;
  }
}
```

### 2. shadcn/ui Integration Rules

#### Component Installation
```bash
# Install shadcn/ui components
npx shadcn-ui@latest init
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add form
```

#### Component Usage Rules
```typescript
// ✅ Import from ui directory
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// ✅ Use with proper TypeScript props
<Button 
  variant="default" 
  size="lg" 
  disabled={isLoading}
  onClick={handleClick}
>
  Submit
</Button>

// ✅ Combine with custom styling
<Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600">
  Gradient Button
</Button>
```

#### Composition Patterns
```typescript
// ✅ Compose complex UI from primitives
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

function UserDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Edit Profile</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Make changes to your profile here. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <UserForm />
      </DialogContent>
    </Dialog>
  );
}
```

#### Theme Customization
```typescript
// components/theme-provider.tsx
'use client';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { type ThemeProviderProps } from 'next-themes/dist/types';

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

// app/layout.tsx
import { ThemeProvider } from '@/components/theme-provider';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ClerkProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
```

### 3. Styling Best Practices

#### Conditional Styling with cn()
```typescript
// lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage in components
import { cn } from '@/lib/utils';

interface CardProps {
  variant?: 'default' | 'outlined' | 'filled';
  className?: string;
}

export function Card({ variant = 'default', className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border bg-card text-card-foreground shadow-sm',
        {
          'border-border': variant === 'outlined',
          'bg-muted': variant === 'filled',
        },
        className
      )}
      {...props}
    />
  );
}
```

#### Animation and Transitions
```typescript
// ✅ Use Tailwind's built-in animations
<div className="transform transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg">
  <Card>
    <CardContent>Hover me</CardContent>
  </Card>
</div>

// ✅ Custom animations with CSS variables
// globals.css
@layer utilities {
  .animate-fade-in {
    animation: fade-in 0.5s ease-in-out;
  }
  
  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
```

#### Responsive Typography
```typescript
// ✅ Consistent typography scale
<div className="space-y-4">
  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
    Main Heading
  </h1>
  <h2 className="text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">
    Section Heading
  </h2>
  <p className="text-base text-muted-foreground sm:text-lg">
    Body text that scales appropriately
  </p>
</div>
```

## Naming Conventions

### 1. Files and Folders
- **Folders**: kebab-case (`user-profile`, `auth-forms`)
- **Components**: PascalCase (`UserProfile.tsx`, `AuthForm.tsx`)
- **Utilities/Hooks**: camelCase (`useAuth.ts`, `formatDate.ts`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS.ts`, `DATABASE_CONFIG.ts`)
- **Types**: PascalCase (`UserTypes.ts`, `ApiResponse.ts`)
- **Pages**: lowercase with hyphens (`user-profile/page.tsx`)

### 2. Variables and Functions
- **Variables**: camelCase (`userData`, `isLoading`, `currentUser`)
- **Functions**: camelCase (`fetchUsers`, `handleSubmit`, `validateEmail`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRY_ATTEMPTS`, `DEFAULT_TIMEOUT`)
- **Components**: PascalCase (`UserCard`, `AuthProvider`)
- **Hooks**: camelCase with `use` prefix (`useAuth`, `useLocalStorage`)

### 3. Database and Schema
- **Tables**: snake_case (`user_profiles`, `blog_posts`, `auth_sessions`)
- **Columns**: snake_case (`created_at`, `user_id`, `email_verified`)
- **Indexes**: snake_case with prefix (`idx_users_email`, `idx_posts_author_id`)
- **Relations**: camelCase in TypeScript (`userPosts`, `postAuthor`)

### 4. API and Routes
- **API Routes**: kebab-case (`/api/user-profile`, `/api/auth/sign-in`)
- **Route Groups**: parentheses with kebab-case (`(auth)`, `(protected)`)
- **Dynamic Routes**: brackets with kebab-case (`[user-id]`, `[...slug]`)
- **Server Actions**: camelCase (`createUser`, `updateProfile`)

### 5. Environment Variables
```bash
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/db"
DATABASE_POOL_SIZE=10

# Authentication (Clerk)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."
CLERK_WEBHOOK_SECRET="whsec_..."

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="MyApp"

# External APIs
OPENAI_API_KEY="sk-..."
STRIPE_SECRET_KEY="sk_test_..."
```

### 6. Import/Export Conventions
```typescript
// ✅ Absolute imports with path mapping
import { Button } from '@/components/ui/button';
import { db } from '@/lib/db';
import { userSchema } from '@/lib/validations/user';

// ✅ Barrel exports in index files
// lib/validations/index.ts
export * from './auth';
export * from './user';
export * from './post';

// ✅ Named exports preferred over default
export const UserCard = ({ user }: UserCardProps) => { ... };
export const useUserData = (id: string) => { ... };

// ✅ Default exports only for pages and main components
export default function ProfilePage() { ... }
```

## Best Practices

### 1. Performance Optimization

#### Next.js 15 Performance Rules
```typescript
// ✅ Use Server Components by default for better performance
export default async function ProductPage({ params }: { params: { id: string } }) {
  // Server-side data fetching - no client bundle impact
  const product = await db.select().from(products).where(eq(products.id, params.id));
  
  return (
    <div>
      <ProductHeader product={product} />
      <Suspense fallback={<ProductDetailsSkeleton />}>
        <ProductDetails productId={params.id} />
      </Suspense>
    </div>
  );
}

// ✅ Use dynamic imports for code splitting
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <p>Loading...</p>,
  ssr: false, // Only if component doesn't need SSR
});

// ✅ Optimize images with Next.js Image component
import Image from 'next/image';

<Image
  src="/product-image.jpg"
  alt="Product"
  width={500}
  height={300}
  priority // For above-the-fold images
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>
```

#### React Query Optimization
```typescript
// ✅ Implement proper stale time and cache time
export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (was cacheTime)
    refetchOnWindowFocus: false,
    refetchOnReconnect: 'always',
  });
}

// ✅ Use query invalidation strategically
const createProductMutation = useMutation({
  mutationFn: createProduct,
  onSuccess: () => {
    // Only invalidate related queries
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
  },
});

// ✅ Prefetch data for better UX
const queryClient = useQueryClient();

const handleProductHover = (productId: string) => {
  queryClient.prefetchQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProduct(productId),
    staleTime: 60 * 1000, // 1 minute
  });
};
```

#### Database Performance
```typescript
// ✅ Use proper indexes in Drizzle schema
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  emailIdx: index('idx_users_email').on(table.email),
  createdAtIdx: index('idx_users_created_at').on(table.createdAt),
}));

// ✅ Optimize queries with proper joins
const getUsersWithPosts = await db
  .select({
    user: users,
    postCount: count(posts.id),
  })
  .from(users)
  .leftJoin(posts, eq(users.id, posts.authorId))
  .groupBy(users.id)
  .limit(10);

// ✅ Use transactions for related operations
await db.transaction(async (tx) => {
  const user = await tx.insert(users).values(userData).returning();
  await tx.insert(profiles).values({ userId: user[0].id, ...profileData });
});
```

### 2. Error Handling Strategy

#### Global Error Boundaries
```typescript
// app/error.tsx
'use client';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h2 className="text-xl font-semibold">Something went wrong!</h2>
      <Button onClick={() => reset()} className="mt-4">
        Try again
      </Button>
    </div>
  );
}

// app/not-found.tsx
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h2 className="text-xl font-semibold">Page Not Found</h2>
      <p className="text-muted-foreground">Could not find requested resource</p>
    </div>
  );
}
```

#### API Error Handling
```typescript
// lib/api/client.ts
class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.message || 'An error occurred',
        errorData.code
      );
    }

    return response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, 'Network error occurred');
  }
}

// React Query error handling
export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: () => apiRequest<Product[]>('/api/products'),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false; // Don't retry 404s
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}
```

### 3. Type Safety Best Practices

#### End-to-End Type Safety
```typescript
// lib/validations/user.ts
export const createUserSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  age: z.number().int().min(13).max(120),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

// app/api/users/route.ts
import { createUserSchema } from '@/lib/validations/user';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = createUserSchema.parse(body);
    
    const user = await db.insert(users).values(validatedData).returning();
    return Response.json(user[0]);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    return Response.json({ error: 'Internal error' }, { status: 500 });
  }
}

// Client-side usage
const createUserMutation = useMutation({
  mutationFn: (data: CreateUserInput) => 
    apiRequest<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
});
```

#### Drizzle Type Integration
```typescript
// lib/db/schema.ts
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Infer types from schema
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// Use in components
interface UserCardProps {
  user: User; // Type-safe user object
}
```

### 4. Security Best Practices

#### Input Validation and Sanitization
```typescript
// Always validate with Zod
const sanitizedInput = userInputSchema.parse(untrustedInput);

// Server Actions with auth
import { auth } from '@clerk/nextjs';
import { z } from 'zod';

const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).trim(),
  lastName: z.string().min(1).max(50).trim(),
  bio: z.string().max(500).optional(),
});

export async function updateProfile(formData: FormData) {
  const { userId } = auth();
  if (!userId) throw new Error('Unauthorized');

  const rawData = Object.fromEntries(formData);
  const validatedData = updateProfileSchema.parse(rawData);

  await db.update(users)
    .set(validatedData)
    .where(eq(users.clerkId, userId));
}
```

#### Environment Variables Validation
```typescript
// lib/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  CLERK_SECRET_KEY: z.string().min(1),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  NODE_ENV: z.enum(['development', 'production', 'test']),
});

export const env = envSchema.parse(process.env);
```

### 5. Testing Strategy

#### Component Testing
```typescript
// __tests__/components/UserCard.test.tsx
import { render, screen } from '@testing-library/react';
import { UserCard } from '@/components/UserCard';

const mockUser = {
  id: '1',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
};

describe('UserCard', () => {
  it('renders user information correctly', () => {
    render(<UserCard user={mockUser} />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });
});
```

#### API Route Testing
```typescript
// __tests__/api/users.test.ts
import { createMocks } from 'node-mocks-http';
import handler from '@/app/api/users/route';

describe('/api/users', () => {
  it('creates a user successfully', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
      },
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(201);
    const data = JSON.parse(res._getData());
    expect(data.email).toBe('test@example.com');
  });
});
```

### 6. Deployment and DevOps

#### Production Configuration
```typescript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true,
  },
  images: {
    domains: ['images.unsplash.com', 'via.placeholder.com'],
    formats: ['image/webp', 'image/avif'],
  },
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

module.exports = nextConfig;
```

#### Build Scripts
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "db:generate": "drizzle-kit generate:pg",
    "db:push": "drizzle-kit push:pg",
    "db:migrate": "tsx lib/db/migrate.ts",
    "db:studio": "drizzle-kit studio",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:e2e": "playwright test"
  }
}
```

---

## Quick Reference Commands

### Development Workflow
```bash
# Start development server
npm run dev

# Type checking
npm run type-check

# Database operations
npm run db:push          # Push schema changes
npm run db:generate      # Generate migrations
npm run db:migrate       # Run migrations
npm run db:studio        # Open Drizzle Studio

# Testing
npm run test             # Unit tests
npm run test:watch       # Watch mode
npm run test:e2e         # E2E tests

# Building
npm run build            # Production build
npm run start            # Start production server
```

### Code Quality
```bash
# Linting and formatting
npm run lint             # ESLint check
npm run lint:fix         # Fix linting issues
npm run format           # Prettier formatting

# Type safety
npm run type-check       # TypeScript check
```

### Database Management
```bash
# Schema management
drizzle-kit generate:pg  # Generate migrations from schema changes
drizzle-kit push:pg      # Push schema directly to database (dev only)
drizzle-kit drop         # Drop database

# Data management
drizzle-kit studio       # Visual database browser
drizzle-kit introspect   # Generate schema from existing database
```

This comprehensive architecture ensures maintainable, scalable, and performant applications with modern best practices, end-to-end type safety, and robust error handling throughout the entire stack.

---

## Architecture Decision Records (ADRs)

### ADR-001: Why This Tech Stack?

**Decision**: Use Next.js 15 + Tailwind v4 + shadcn/ui + Clerk + React Query + Drizzle + Zustand

**Rationale**:
- **Next.js 15**: Latest features, App Router stability, excellent DX
- **Tailwind v4**: Performance improvements, better DX, CSS-in-JS alternative
- **shadcn/ui**: Headless components, full customization, excellent accessibility
- **Clerk**: Best-in-class auth, handles edge cases, great developer experience
- **React Query**: Industry standard for server state, excellent caching
- **Drizzle**: Type-safe, performant, SQL-like syntax, great migrations
- **Zustand**: Minimal client state needs, simple API, good performance

**Consequences**: 
- Slightly steeper learning curve for teams new to these tools
- Excellent developer experience and maintainability
- Strong ecosystem and community support

### ADR-002: Feature-Based vs Layer-Based Architecture

**Decision**: Use feature-based folder structure with shared utilities

**Rationale**:
- Easier to locate related files
- Better scalability for large teams
- Cleaner separation of concerns
- Matches domain-driven design principles

**Implementation**:
```
components/
├── features/
│   ├── auth/          # All auth-related components
│   ├── dashboard/     # All dashboard components
│   └── profile/       # All profile components
├── ui/                # Shared UI primitives
└── layout/            # Shared layout components
```

### ADR-003: Server Components First Strategy

**Decision**: Use Server Components by default, Client Components only when necessary

**Rationale**:
- Better performance (smaller bundle sizes)
- Improved SEO
- Faster initial page loads
- Reduced JavaScript on the client

**Guidelines**:
- Data fetching → Server Component
- Interactivity → Client Component
- Authentication guards → Server Component
- Form handling → Client Component

---

## Troubleshooting Guide

### Common Issues and Solutions

#### 1. Hydration Mismatches
```typescript
// ❌ Problem: Server/client content differs
function Component() {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null; // This causes hydration issues
}

// ✅ Solution: Use proper SSR checks
import { useIsomorphicLayoutEffect } from '@/lib/hooks/use-isomorphic-layout-effect';

function Component() {
  const [isClient, setIsClient] = useState(false);
  
  useIsomorphicLayoutEffect(() => {
    setIsClient(true);
  }, []);
  
  return (
    <div>
      {isClient ? <ClientOnlyComponent /> : <ServerComponent />}
    </div>
  );
}
```

#### 2. Clerk Auth in Server Components
```typescript
// ❌ Problem: useUser() in Server Component
import { useUser } from '@clerk/nextjs'; // This won't work

export default function ServerPage() {
  const { user } = useUser(); // Error!
}

// ✅ Solution: Use auth() in Server Components
import { auth, currentUser } from '@clerk/nextjs';

export default async function ServerPage() {
  const { userId } = auth();
  const user = await currentUser();
  
  if (!userId) {
    redirect('/sign-in');
  }
}
```

#### 3. React Query SSR Issues
```typescript
// ❌ Problem: Query runs on server and client
function Component() {
  const { data } = useQuery({
    queryKey: ['data'],
    queryFn: fetchData, // Runs twice
  });
}

// ✅ Solution: Prefetch on server, use on client
// In Server Component
export default async function Page() {
  const queryClient = new QueryClient();
  
  await queryClient.prefetchQuery({
    queryKey: ['data'],
    queryFn: fetchData,
  });
  
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ClientComponent />
    </HydrationBoundary>
  );
}
```

#### 4. Drizzle Schema Sync Issues
```bash
# Problem: Schema out of sync with database
# Solution: Always generate and apply migrations

# Generate migration
npm run db:generate

# Review the migration file
# Apply migration
npm run db:migrate

# For development only (destructive)
npm run db:push
```

#### 5. Tailwind Classes Not Working
```typescript
// ❌ Problem: Dynamic classes not included
const buttonClass = `bg-${color}-500`; // Won't work

// ✅ Solution: Use safelist or complete class names
// tailwind.config.js
module.exports = {
  safelist: [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
  ],
  // Or use complete class names
};

// Or use CSS variables
const buttonClass = `bg-primary-500`; // Defined in theme
```

---

## Migration Guides

### From Pages Router to App Router

1. **Move pages to app directory**:
```bash
# Old structure
pages/
├── index.tsx          # → app/page.tsx
├── about.tsx          # → app/about/page.tsx
└── users/[id].tsx     # → app/users/[id]/page.tsx
```

2. **Update layouts**:
```typescript
// pages/_app.tsx → app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
```

3. **Convert API routes**:
```typescript
// pages/api/users.ts → app/api/users/route.ts
export async function GET() {
  // Handle GET request
}

export async function POST(request: Request) {
  // Handle POST request
}
```

### From Other Auth Solutions to Clerk

1. **Remove existing auth logic**
2. **Install Clerk**:
```bash
npm install @clerk/nextjs
```

3. **Set up environment variables**
4. **Wrap app with ClerkProvider**
5. **Replace auth hooks**:
```typescript
// Before
const { user, signOut } = useAuth();

// After
const { user, signOut } = useUser();
```

---

This rule book provides a complete foundation for building modern, scalable web applications with this tech stack. The architecture emphasizes type safety, performance, and developer experience while maintaining flexibility for future growth and changes.
  return <ErrorBoundary error={error} />;
}

if (isLoading) {
  return <LoadingSpinner />;
}
```

### 3. Type Safety
- Always define interfaces for props and data
- Use Zod for runtime validation
- Leverage TypeScript strict mode
- Use proper generic types

### 4. Testing Strategy
- Unit tests for utilities and hooks
- Integration tests for API routes
- Component tests for UI components
- E2E tests for critical user flows

### 5. Security
- Validate all inputs with Zod
- Use middleware for authentication
- Sanitize database queries
- Implement proper CORS policies
- Use environment variables for secrets

---

## Quick Reference Commands

### Development
```bash
# Start development server
npm run dev

# Run database migrations
npm run db:push

# Generate database types
npm run db:generate

# Build for production
npm run build
```

### Database
```bash
# Create migration
npm run db:generate

# Apply migrations
npm run db:push

# View database
npm run db:studio
```

This architecture ensures maintainable, scalable, and type-safe applications with clear separation of concerns and consistent patterns across the entire stack.