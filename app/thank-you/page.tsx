import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import styles from "./ThankYou.module.css";

export const metadata: Metadata = {
  title: "Thank You | Surabhi Astrology Consultation",
  description: "Your consultation inquiry has been received by the Surabhi Astrology team.",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="thank-you-title">
        <Link className={styles.brand} href="/" aria-label="Surabhi Astrology home">
          SURABHI ASTROLOGY
        </Link>
        <span className={styles.mark} aria-hidden="true">
          <Check size={28} strokeWidth={1.8} />
        </span>
        <p className={styles.eyebrow}>YOUR INQUIRY IS WITH OUR TEAM</p>
        <h1 id="thank-you-title">Thank you for reaching out.</h1>
        <p className={styles.copy}>
          The Surabhi Astrology team has received your consultation inquiry. They will review your
          details and contact you to discuss the consultation and a suitable time.
        </p>
        <p className={styles.copy}>
          A confirmation email is being sent to the address you provided.
        </p>
        <p className={styles.note}>
          Your preferred time is not a confirmed booking. The team will personally confirm the
          appointment details with you.
        </p>
        <Link className={styles.homeLink} href="/">
          <ArrowLeft size={17} aria-hidden="true" /> Back to the consultation page
        </Link>
      </section>
    </main>
  );
}
