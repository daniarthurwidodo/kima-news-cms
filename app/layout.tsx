import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { Toaster } from "@/shared/components/ui/sonner";
import { TooltipProvider } from "@/shared/components/ui/tooltip";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Kima News CMS",
  description: "Kima News content API and admin",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={nunito.variable}>
      <body>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}
