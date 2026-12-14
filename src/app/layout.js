import { Geist, Geist_Mono } from "next/font/google";
import "@/app/globals.css";
import ReduxProvider from "@/redux/provider/redux-provider";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "next-themes";
import AppContent from "@/components/app-contents";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Your System Name",
  description: "Your System Name",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppContent>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <ReduxProvider>{children}</ReduxProvider>
            <Toaster position="top-center" richColors />
          </ThemeProvider>
        </AppContent>
      </body>
    </html>
  );
}
