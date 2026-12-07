import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import { Toaster } from "sonner";
import "./globals.css";

const description = "Plataforma de briefing da GBRAND para planejamento de conteúdo e roteirização.";

export const metadata: Metadata = {
  // Base absoluta para a og:image (WhatsApp e afins só aceitam URL completa).
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://briefing.gbrandoficial.com"),
  title: { default: "GBRAND Briefing", template: "%s · GBRAND Briefing" },
  description,
  robots: { index: false, follow: false },
  // A imagem vem de app/opengraph-image.png (convenção do Next).
  openGraph: { type: "website", siteName: "GBRAND", locale: "pt_BR", title: "GBRAND Briefing", description },
  twitter: { card: "summary_large_image", title: "GBRAND Briefing", description },
};
export const viewport: Viewport = { themeColor: "#FAFAF8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Toaster position="bottom-center" toastOptions={{ classNames: { toast: "!font-sans !border-line !shadow-lift" } }} />
      </body>
    </html>
  );
}
