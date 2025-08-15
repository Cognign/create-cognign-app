import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { SignInButton, SignUpButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect('/dashboard');
  }

  return (
    <div className="container mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-bold mb-6">Welcome to App</h1>
      <p className="text-xl text-muted-foreground mb-8">
        A modern web application built with Next.js, Clerk, and more.
      </p>
      <div className="flex gap-4 justify-center">
        <SignUpButton>
          <Button>Get Started</Button>
        </SignUpButton>
        <SignInButton>
          <Button variant="outline">Sign In</Button>
        </SignInButton>
      </div>
    </div>
  );
}
