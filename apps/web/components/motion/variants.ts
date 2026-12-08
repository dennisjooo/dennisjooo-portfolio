const fadeEase = [0.16, 1, 0.3, 1] as const;

function createStaggerContainer(
  staggerChildren: number,
  delayChildren: number,
) {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}

export function createFadeItem(delay = 0) {
  return {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.32, ease: fadeEase, delay },
    },
  };
}

export const staggerContainer = createStaggerContainer(0.05, 0.04);
export const headerStaggerContainer = createStaggerContainer(0.05, 0.02);
export const timelineDesktopContainer = createStaggerContainer(0.06, 0.04);
export const fadeItem = createFadeItem();

export const dashboardContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export const dashboardItemVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
};

export const tabContentVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.24 },
};

export function fadeIn(delay = 0, duration = 0.32) {
  return {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration, delay },
  };
}
