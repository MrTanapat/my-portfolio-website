import type { Metadata } from "next";
import { Anuphan, Bai_Jamjuree, JetBrains_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { prisma } from "@/lib/prisma";
import "./globals.css";

// Body — Thai + Latin, readable at small sizes
const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-anuphan",
  display: "swap",
});

// Display — Thai + Latin headings
const baiJamjuree = Bai_Jamjuree({
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  variable: "--font-bai-jamjuree",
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
  let defaultTheme = "light";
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
      className={`${anuphan.variable} ${baiJamjuree.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col">
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
        <SpeedInsights />
      </body>
    </html>
  );
}
