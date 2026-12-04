import { AdminFormLayout } from "@/components/admin/shared/AdminFormLayout";
import { ShotForm } from "@/components/shot-admin/shot-form";

export default function NewShotPage() {
  return (
    <AdminFormLayout title="New" titleAccent="Photo" subtitle="Add to the log">
      <ShotForm />
    </AdminFormLayout>
  );
}
