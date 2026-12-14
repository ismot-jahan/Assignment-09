"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { PageHeader } from "@/components/common/PageHeader";
import { UsersTable } from "@/components/dashboard/UsersTable";
import { useAsync } from "@/hooks/useAsync";
import { userService } from "@/services/user.service";

export default function AdminUsersPage() {
  const { data, loading, error, reload } = useAsync(() => userService.getAll(), []);

  return (
    <>
      <PageHeader title="All Users" description="Manage user roles." />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <UsersTable rows={data?.data ?? []} loading={loading} onChanged={reload} />
      )}
    </>
  );
}