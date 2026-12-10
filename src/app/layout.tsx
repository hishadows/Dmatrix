import type { Metadata, Viewport } from "next";
import { Archivo, Hind_Vadodara, Inter } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import { StoreProvider } from "@/lib/store";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { themeBootScript } from "@/lib/theme";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], weight: ["700", "800", "900"] });
const gujarati = Hind_Vadodara({ variable: "--font-gujarati", subsets: ["gujarati", "latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  verification: { google: "wih9T-y3ftLwNshyM4E6nE74ITUYJIiZjcGzACkJhBA" },
  title: "DMatrix Dance Academy, Patan",
  description: "Dance, aerobics, yoga, wedding choreography, school trips and events in Patan, Gujarat.",
  applicationName: "DMatrix",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "DMatrix Dance Academy",
    title: "DMatrix Dance Academy, Patan",
    description: "Dance, aerobics, yoga, wedding choreography, school trips and events in Patan, Gujarat.",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: "DMatrix Dance Academy" }],
  },
  appleWebApp: { capable: true, title: "DMatrix", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e10" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${archivo.variable} ${gujarati.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-full">
        <LangProvider>
          <StoreProvider>{children}</StoreProvider>
        </LangProvider>
      </body>
    </html>
  );
}
