import { ContactLoader } from "@/components/loader/ContactLoader";

export function AdminLoading() {
  return (
    <div className="flex h-64 w-full items-center justify-center text-muted-foreground">
      <ContactLoader size="lg" label="Loading" />
    </div>
  );
}
