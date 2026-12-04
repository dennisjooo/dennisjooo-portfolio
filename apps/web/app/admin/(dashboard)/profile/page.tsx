"use client";

import Image from "next/image";
import { PROFILE_FOLDER } from "@/lib/storage/paths";
import { CameraIcon, ArrowPathIcon } from "@heroicons/react/24/outline";
import { siteToast } from "@/lib/ui/siteToast";
import { useSiteConfig } from "@/components/admin/hooks/useSiteConfig";
import { useImageUpload } from "@/components/admin/hooks/useImageUpload";
import { AdminPageHeader } from "@/components/admin/shared/AdminPageHeader";
import { LoadingSpinner } from "@/components/admin/shared/LoadingSpinner";
import { DEFAULT_PROFILE_IMAGE } from "@/lib/constants/site";

export default function ProfileAdminPage() {
  const { config, loading, updateConfig } = useSiteConfig();
  const { uploading, onFileChange } = useImageUpload({
    folder: PROFILE_FOLDER,
    onUploaded: async (url) => {
      try {
        await updateConfig({ profileImageUrl: url });
      } catch {
        return;
      }
      siteToast.success("Profile updated!");
    },
  });

  const imageUrl = config?.profileImageUrl || DEFAULT_PROFILE_IMAGE;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Profile"
        titleAccent="Settings"
        subtitle="Global configuration & identity"
      />

      <div className="max-w-2xl rounded-2xl border border-border border-border/50 bg-background p-8">
        <div className="flex flex-col items-start gap-8 md:flex-row">
          <div className="group relative">
            <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-background shadow-xl">
              {imageUrl && (
                <Image
                  src={imageUrl}
                  alt="Profile"
                  fill
                  className="object-cover"
                  unoptimized={imageUrl.startsWith("http")}
                />
              )}
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-xs">
                  <ArrowPathIcon className="h-8 w-8 animate-spin text-white" />
                </div>
              )}
            </div>

            <label
              htmlFor="profile-upload"
              className="absolute right-0 bottom-0 cursor-pointer rounded-full bg-primary p-3 text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <CameraIcon className="h-5 w-5" />
              <input
                id="profile-upload"
                type="file"
                accept="image/*"
                onChange={onFileChange}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex-1 space-y-4">
            <h3 className="font-sans text-xl font-bold">Profile Picture</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This image will be displayed on your homepage and navigation bar.
              Recommended size: 500x500px. JPG, PNG or WebP.
            </p>

            <div className="border-t border-border/50 pt-4">
              <h4 className="mb-3 font-mono text-xs text-muted-foreground">
                Current Source
              </h4>
              <code className="block w-full rounded-lg border border-border/50 bg-muted/50 p-3 font-mono text-xs break-all text-muted-foreground">
                {imageUrl}
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
