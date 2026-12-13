import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppProvider } from "@/lib/store";
import { Gate } from "@/components/gate";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "Vigor",
  description: "Treino, alimentação e progresso — o teu plano de saúde.",
  appleWebApp: { capable: true, title: "Vigor", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#F4F5F0",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-PT" className={`${inter.variable} ${grotesk.variable} antialiased`}>
      <body>
        <AppProvider>
          <Gate>{children}</Gate>
        </AppProvider>
      </body>
    </html>
  );
}
