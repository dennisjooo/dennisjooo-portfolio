import { ArrowUpRightIcon } from "@heroicons/react/24/outline";

interface Link {
  url: string;
  text: string;
}

interface ProjectLinksProps {
  links: Link[];
}

export default function ProjectLinks({ links }: ProjectLinksProps) {
  return (
    <div>
      <span className="mb-6 block font-mono text-xs text-muted-foreground">
        Resources & Stuffs
      </span>

      <nav className="flex flex-wrap gap-4">
        {links.map((link, index) => (
          <ProjectLink key={index} {...link} />
        ))}
      </nav>
    </div>
  );
}

function ProjectLink({ url, text }: Link) {
  return (
    <a
      href={url}
      className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
      target="_blank"
      rel="noopener noreferrer"
    >
      {text}
      <ArrowUpRightIcon className="h-4 w-4" />
    </a>
  );
}
