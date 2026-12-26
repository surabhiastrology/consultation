import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { TrackingConsent } from "@/components/TrackingConsent";
import { Providers } from "./providers";

const cormorant = localFont({
  src: "../assets/fonts/cormorant-garamond-latin.woff2",
  weight: "300 700",
  variable: "--font-serif",
  display: "swap",
});
const karla = localFont({
  src: "../assets/fonts/karla-latin.woff2",
  weight: "300 700",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://consultation.surabhiastrology.com"),
  title: "Personal Astrology Consultation | Surabhi Astrology",
  description:
    "Explore a personal astrology consultation with Surbhi Gupta. Share your question and preferred time; the team will contact you to discuss the next steps.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "A conversation for the questions that matter | Surabhi Astrology",
    description: "Personal astrology guidance with Surbhi Gupta. Share your question and begin the conversation.",
    url: "/",
    siteName: "Surabhi Astrology",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${karla.variable}`}>
      <body>
        <Providers>
          <script
            async
            src="https://www.googletagmanager.com/gtag/js?id=AW-966610935"/>
          <script
            dangerouslySetInnerHTML={{__html:`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new/**/Date());gtag('config','AW-966610935');`}}/>
          {children}
          <TrackingConsent />
        </Providers>
      </body>
    </html>
  );
}
