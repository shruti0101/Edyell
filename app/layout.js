import { Roboto } from "next/font/google";
import "./globals.css";
import Layoutwrapper from "@/components/layout/Layoutwrapper";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata = {
  title: "Edyell - ride your way",
  description: "Shop EDYELL riding communication devices and accessories.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${roboto.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Layoutwrapper>
          {children}
        </Layoutwrapper>
      </body>
    </html>
  );
}