import { PageHeader } from "@/components/common/PageHeader";
import { ProfileForm } from "@/components/forms/ProfileForm";

export default function AdminProfilePage() {
  return (
    <>
      <PageHeader title="My Profile" description="Update your personal information." />
      <ProfileForm />
    </>
  );
}
