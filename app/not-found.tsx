import Link from "next/link";
import Glass from "@/components/ui/Glass";
import { ArrowLeft } from "@/components/ui/Icons";

export const metadata = { title: "Lost in space — 404" };

export default function NotFound() {
  return (
    <main id="main" className="site-main min-h-[100svh] grid place-items-center px-5" data-scene="5">
      <Glass strong refract className="max-w-[620px] w-full p-8 md:p-14 text-center" radius={40}>
        <p className="eyebrow">Error 404 — Signal lost</p>
        <p className="mt-6 text-[120px] md:text-[168px] font-semibold tracking-[-0.08em] leading-[0.8]">404</p>
        <h1 className="mt-6 text-[28px] md:text-[34px] font-semibold tracking-[-0.035em]">
          This corner of the universe <span className="serif-accent font-normal">doesn&apos;t exist</span> — yet.
        </h1>
        <p className="mt-4 text-ink-soft">The page you were looking for drifted away. Let&apos;s take you back to familiar light.</p>
        <Link href="/" className="glass btn btn-dark mt-10" data-magnetic="0.28">
          <span>Return to the universe</span>
          <span className="btn-icon"><ArrowLeft /></span>
        </Link>
      </Glass>
    </main>
  );
}
