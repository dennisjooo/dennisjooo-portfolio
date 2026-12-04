"use client";

import { m } from "@/components/motion";
import { NavigationCard } from "./NavigationCard";
import { dashboardContainerVariants as containerVariants } from "@/components/motion/variants";
import {
  adminDashboardCards as navigationCards,
  type AdminNavItem,
} from "@/lib/constants/adminNav";

interface NavigationCardsProps {
  counts: Partial<Record<NonNullable<AdminNavItem["countKey"]>, number>>;
  countsLoading: boolean;
}

export function NavigationCards({
  counts,
  countsLoading,
}: NavigationCardsProps) {
  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-6 gap-2 md:gap-4"
    >
      {navigationCards.map((card) => {
        const count = card.countKey && counts[card.countKey];
        const stat = countsLoading
          ? undefined
          : count !== undefined
            ? `${count} Items`
            : card.stat;
        return (
          <NavigationCard
            key={card.href}
            className={card.isSetting ? "col-span-2" : "col-span-3"}
            title={card.title}
            description={card.description}
            href={card.href}
            icon={card.icon}
            stat={stat}
          />
        );
      })}
    </m.div>
  );
}
