'use client';

{{#if includeAuth}}
import { SignedIn, SignedOut, SignInButton, SignUpButton } from '@clerk/nextjs';
import { UserButton } from '@/components/auth/user-button';
{{/if}}
import { ThemeToggle } from '@/components/ui/theme-toggle';

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">App</h1>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {{#if includeAuth}}
          <SignedOut>
            <SignInButton />
            <SignUpButton />
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
          {{/if}}
        </div>
      </div>
    </header>
  );
}
