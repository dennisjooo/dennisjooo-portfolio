import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeftIcon className="h-4 w-4" />
      {children}
    </Link>
  );
}
