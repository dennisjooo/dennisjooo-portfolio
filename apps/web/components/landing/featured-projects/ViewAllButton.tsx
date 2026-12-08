import Link from "next/link";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

export const ViewAllButton = () => {
  return (
    <div className="mt-12 flex w-full justify-center md:mt-16">
      <Link
        href="/blogs"
        prefetch
        className="group -my-3.5 inline-flex items-center gap-2 py-3.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        Read the blog
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </div>
  );
};
