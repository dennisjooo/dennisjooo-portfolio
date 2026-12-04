import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import dynamic from "next/dynamic";

const MotionProvider = dynamic(() =>
  import("@/components/motion/MotionProvider").then((m) => ({
    default: m.MotionProvider,
  })),
);

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider dynamic>
      <MotionProvider>{children}</MotionProvider>
    </ClerkProvider>
  );
}
