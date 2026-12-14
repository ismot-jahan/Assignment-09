import { PageHeader } from "@/components/common/PageHeader";
import { ProfileForm } from "@/components/forms/ProfileForm";

export default function CustomerProfilePage() {
  return (
    <>
      <PageHeader title="Profile" description="Update your personal information." />
      <ProfileForm />
    </>
  );
}