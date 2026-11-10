import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "GBRAND Briefing", template: "%s · GBRAND Briefing" },
  description: "Plataforma de briefing da GBRAND para planejamento de conteúdo e roteirização.",
  robots: { index: false, follow: false },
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
