"use client";

import React from "react";
import Link from "next/link";
import { SectionHeader } from "@/components/shared/layout/SectionHeader";
import { SectionShell } from "@/components/shared/layout/SectionShell";
import { CONTACT_ICON_MAP } from "@/lib/constants/contactIcons";
import type { ContactLinkData } from "@/lib/types/contacts";
import {
  m,
  viewportSettings,
  staggerContainer,
  fadeItem,
  useInViewReveal,
  useMotionSafe,
} from "@/components/motion";

interface ContactsProps {
  contacts: ContactLinkData[];
}

const Contacts: React.FC<ContactsProps> = ({ contacts }) => {
  const headingMotion = useInViewReveal(staggerContainer);
  const listMotion = useInViewReveal(staggerContainer);
  const fade = useMotionSafe(fadeItem);

  const links = contacts.map((contact) => {
    const Icon = CONTACT_ICON_MAP[contact.icon];
    return {
      href: contact.href,
      ariaLabel: contact.ariaLabel,
      icon: <Icon className="size-5" />,
    };
  });

  return (
    <SectionShell
      id="contact"
      spacing="compact"
      className="flex min-h-[80vh] flex-col pb-0"
      innerClassName="flex flex-1 flex-col"
    >
      <SectionHeader number="06." title="Contact" />

      <div className="flex flex-1 flex-col items-center justify-center py-12">
        <m.div
          {...headingMotion}
          viewport={viewportSettings.onceDeep}
          className="flex max-w-xl flex-col items-center text-center"
        >
          <m.h3
            variants={fade}
            className="font-serif text-5xl leading-tight tracking-tight text-foreground md:text-6xl"
          >
            Let&apos;s talk
          </m.h3>
          <m.p
            variants={fade}
            className="mt-5 font-sans text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            AI ideas, half-finished side projects, sim racing lap times, or a
            good comic recommendation. My inbox is open.
          </m.p>
        </m.div>

        <m.ul
          {...listMotion}
          viewport={viewportSettings.once}
          className="mt-10 flex items-center gap-2"
        >
          {links.map(({ href, ariaLabel, icon }) => (
            <m.li key={ariaLabel} variants={fade}>
              <Link
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={ariaLabel}
                className="flex size-11 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) focus-visible:outline-solid"
              >
                {icon}
              </Link>
            </m.li>
          ))}
        </m.ul>
      </div>
    </SectionShell>
  );
};

export default Contacts;
