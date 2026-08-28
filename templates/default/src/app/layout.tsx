import type { Metadata } from "next";
import { Inter } from "next/font/google";
{{#if includeAuth}}
import { ClerkProvider } from "@clerk/nextjs";
{{/if}}
import { QueryProvider } from "@/lib/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Header } from "@/components/layout/header";
import "./globals.css";

import { env } from "@/lib/config/env";

const inter = Inter({ subsets: ["latin"] });
const appDescription =
  "A modern web application built with Next.js{{#if includeAuth}}, Clerk{{/if}}{{#if includeDatabase}}, and Drizzle{{/if}}";

export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
  title: {
    default: env.NEXT_PUBLIC_APP_NAME,
    template: `%s | ${env.NEXT_PUBLIC_APP_NAME}`,
  },
  description: appDescription,
  openGraph: {
    title: env.NEXT_PUBLIC_APP_NAME,
    description: appDescription,
    url: env.NEXT_PUBLIC_APP_URL,
    siteName: env.NEXT_PUBLIC_APP_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: env.NEXT_PUBLIC_APP_NAME,
    description: appDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            <Header />
            <main>{children}</main>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );

  {{#if includeAuth}}
  return <ClerkProvider>{content}</ClerkProvider>;
  {{else}}
  return content;
  {{/if}}
}
