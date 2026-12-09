import Image from "next/image";
import { ArrowUpTrayIcon, DocumentIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { formStyles } from "@/components/admin/shared/formStyles";
import { FormField } from "@/components/admin/shared/FormField";
import { ContactLoader } from "@/components/loader/ContactLoader";

interface CertificateFileFieldProps {
  link: string;
  uploading: boolean;
  onLinkChange: (url: string) => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function fileNameFromUrl(url: string): string {
  try {
    const name = decodeURIComponent(
      new URL(url).pathname.split("/").pop() ?? "",
    );
    return name || url;
  } catch {
    return url;
  }
}

function isImageUrl(url: string): boolean {
  return /\.(webp|png|jpe?g|gif|avif|svg)(\?|$)/i.test(url.split("?")[0]);
}

export function CertificateFileField({
  link,
  uploading,
  onLinkChange,
  onUpload,
}: CertificateFileFieldProps) {
  const previewName = link ? fileNameFromUrl(link) : "";
  const showImage = Boolean(link && isImageUrl(link));

  return (
    <FormField label="Certificate file" hint="Upload a PDF, image, or zip.">
      <div className="space-y-3">
        <div
          className={cn(
            "relative flex w-full items-center justify-center overflow-hidden rounded-sm border border-border bg-muted",
            showImage ? "h-48" : "min-h-36",
          )}
        >
          {showImage ? (
            <Image
              src={link}
              alt="Certificate preview"
              fill
              loading="lazy"
              className="object-contain p-3"
              unoptimized={link.startsWith("http")}
            />
          ) : link ? (
            <div className="flex max-w-full flex-col items-center gap-2 px-4 py-6 text-center">
              <DocumentIcon className="h-10 w-10 text-muted-foreground" />
              <span className="font-mono text-xs break-all text-muted-foreground">
                {previewName}
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground/50">
              <DocumentIcon className="h-10 w-10" />
              <span className="text-xs">No file selected</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
              <span className="inline-flex items-center gap-2 font-medium text-white">
                <ContactLoader size="sm" />
                Uploading...
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            required
            value={link}
            onChange={(e) => onLinkChange(e.target.value)}
            placeholder="https://..."
            className={`${formStyles.input} font-mono text-xs`}
          />
          <label
            className={cn(
              "flex cursor-pointer items-center justify-center rounded-sm bg-secondary px-4 text-secondary-foreground transition-colors",
              uploading
                ? "pointer-events-none opacity-50"
                : "hover:bg-secondary/80",
            )}
          >
            <ArrowUpTrayIcon className="h-5 w-5" />
            <span className="sr-only">Upload certificate</span>
            <input
              type="file"
              accept="application/pdf,image/*,.zip,application/zip"
              onChange={onUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </FormField>
  );
}
