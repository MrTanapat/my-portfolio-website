import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Thai, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { prisma } from "@/lib/prisma";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-thai",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const config = await prisma.siteConfig.findUnique({
      where: { id: "default" },
    });
    const seo = (config?.seoDefaults ?? {}) as Record<string, string>;
    const title =
      seo.siteTitleEn || "Tanapat Nukool — Software Engineer Portfolio";
    const description =
      seo.descriptionEn ||
      "Personal portfolio of Tanapat Nukool — Software Engineer specializing in TypeScript, React, Next.js, Node.js, Prisma, and PostgreSQL.";

    const baseUrl = new URL(
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    );

    return {
      metadataBase: baseUrl,
      title: {
        default: title,
        template: `%s | Tanapat Nukool`,
      },
      description,
      keywords: seo.keywords || "Software Engineer, TypeScript, React, Next.js, Prisma, PostgreSQL",
      openGraph: {
        title,
        description,
        type: "website",
        images: seo.ogImageUrl ? [seo.ogImageUrl] : ["/images/legacy/Profile.jpg"],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
      },
    };
  } catch {
    return {
      metadataBase: new URL(
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      ),
      title: "Tanapat Nukool — Software Engineer Portfolio",
      description: "Full-Stack TypeScript, React, Next.js, Prisma & PostgreSQL Portfolio",
    };
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let defaultTheme = "dark";
  try {
    const config = await prisma.siteConfig.findUnique({
      where: { id: "default" },
      select: { defaultTheme: true },
    });
    if (config?.defaultTheme) {
      defaultTheme = config.defaultTheme;
    }
  } catch {
    // Fallback if DB is not yet migrated during build
  }

  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexThai.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
