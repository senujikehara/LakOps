import type { Metadata } from "next";
import { Poppins, Inter, Roboto, Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

// Choose your font - uncomment one of these:

// Modern & Clean (Current)
const poppins = Poppins({ 
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ["latin"],
  display: 'swap',
});

// Professional & Readable
// const inter = Inter({ subsets: ["latin"] });

// Tech & Modern
// const roboto = Roboto({ 
//   weight: ['300', '400', '500', '700', '900'],
//   subsets: ["latin"] 
// });

// Elegant & Bold
// const montserrat = Montserrat({ 
//   weight: ['300', '400', '500', '600', '700', '800'],
//   subsets: ["latin"] 
// });

// Clean & Friendly
// const openSans = Open_Sans({ 
//   weight: ['300', '400', '500', '600', '700', '800'],
//   subsets: ["latin"] 
// });

export const metadata: Metadata = {
  title: "LakOps",
  description: "Modern issue tracking system for technical managers",
  icons: {
    icon: '/logoLak.png',
    shortcut: '/logoLak.png',
    apple: '/logoLak.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={poppins.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
