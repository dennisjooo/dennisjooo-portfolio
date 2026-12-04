"use client";

import type { ReactNode } from "react";
import { PhotoProvider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { PHOTO_VIEWER_CONFIG } from "@/lib/constants/photoViewer";

/** The site's full-screen photo viewer. Wrap triggers in PhotoView. */
export function PhotoPreviewProvider({ children }: { children: ReactNode }) {
  return (
    <PhotoProvider
      maskOpacity={PHOTO_VIEWER_CONFIG.maskOpacity}
      speed={() => PHOTO_VIEWER_CONFIG.speed}
    >
      {children}
    </PhotoProvider>
  );
}
