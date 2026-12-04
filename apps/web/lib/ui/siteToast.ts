import { toast, type ExternalToast } from "sonner";

type SiteToastOptions = ExternalToast & { label?: string };

function editorialToast(
  show: typeof toast.success,
  defaults: SiteToastOptions,
  extraClass: string,
) {
  return (message: string, options?: SiteToastOptions) => {
    const { label, className, ...rest } = { ...defaults, ...options };
    return show(label, {
      ...rest,
      description: message,
      className: ["site-toast--editorial", extraClass, className]
        .filter(Boolean)
        .join(" "),
    });
  };
}

export const siteToast = {
  success: editorialToast(
    toast.success,
    { label: "Saved", duration: 3000 },
    "",
  ),
  error: editorialToast(toast.error, { label: "Failed", duration: 4500 }, ""),
  playful: editorialToast(
    toast,
    { label: "Notice", duration: 3000 },
    "site-toast--playful",
  ),
  copied: editorialToast(
    toast.success,
    { label: "Copied", duration: 3000 },
    "",
  ),
};
