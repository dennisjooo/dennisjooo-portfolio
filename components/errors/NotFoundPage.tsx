"use client";

import Link from "next/link";

interface NotFoundPageProps {
  error?: { reset: () => void };
}

const primaryActionClasses =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-pill)] border border-primary bg-primary px-6 font-sans text-sm font-medium text-primary-foreground transition-[background-color,border-color,transform] duration-200 ease-out hover:border-[var(--color-ink-2)] hover:bg-[var(--color-ink-2)] active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] md:text-base";

const secondaryActionClasses =
  "inline-flex min-h-12 items-center justify-center rounded-[var(--radius-pill)] border border-border bg-transparent px-6 font-sans text-sm font-medium text-foreground transition-[background-color,border-color,transform] duration-200 ease-out hover:border-foreground hover:bg-secondary active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] md:text-base";

export function NotFoundPage({ error }: NotFoundPageProps) {
  const isError = Boolean(error);
  const statusCode = isError ? "500" : "404";

  return (
    <section className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pb-12 pt-28 md:pb-16 md:pt-32">
        <p
          aria-hidden="true"
          className="hero-settle -ml-[0.04em] select-none pb-8 font-serif text-[clamp(8.5rem,30vw,24rem)] font-normal leading-[0.8] tracking-[-0.055em] text-foreground md:pb-12"
        >
          {statusCode}
        </p>

        <div className="hero-settle hero-settle-delay grid grid-cols-1 gap-8 border-t border-border pt-8 md:grid-cols-12 md:items-end md:pt-10">
          <div className="min-w-0 md:col-span-7">
            <h1 className="font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.025em] text-foreground">
              {isError ? "That broke." : "Nothing here."}
            </h1>
            <p className="mt-3 max-w-[44ch] font-sans text-base leading-[1.6] text-muted-foreground md:text-lg">
              {isError
                ? "Something failed on our side. Try reloading, or head back home."
                : "This URL doesn't lead anywhere. It may have moved, or never existed."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end">
            {error ? (
              <>
                <button
                  type="button"
                  onClick={error.reset}
                  className={primaryActionClasses}
                >
                  Try again
                </button>
                <Link href="/" className={secondaryActionClasses}>
                  Back home
                </Link>
              </>
            ) : (
              <>
                <Link href="/" className={primaryActionClasses}>
                  Back home
                </Link>
                <Link href="/blogs" className={secondaryActionClasses}>
                  Read the blog
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
