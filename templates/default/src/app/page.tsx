{{#if includeAuth}}
{{#if includeExamples}}
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
{{/if}}
import { SignInButton, SignUpButton } from '@clerk/nextjs';
{{/if}}
import { Button } from '@/components/ui/button';

export default async function Home() {
  {{#if includeAuth}}
  {{#if includeExamples}}
  const { userId } = await auth();

  if (userId) {
    redirect('/dashboard');
  }
  {{/if}}
  {{/if}}

  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-bold mb-6">Welcome to App</h1>
      <p className="text-xl text-muted-foreground mb-8">
        A modern web application built with Next.js{{#if includeAuth}}, Clerk{{/if}}{{#if includeDatabase}}, and Drizzle{{/if}}.
      </p>
      <div className="flex gap-4 justify-center">
        {{#if includeAuth}}
        <SignUpButton>
          <Button>Get Started</Button>
        </SignUpButton>
        <SignInButton>
          <Button variant="outline">Sign In</Button>
        </SignInButton>
        {{else}}
        <Button>Get Started</Button>
        {{/if}}
      </div>
    </div>
  );
}
