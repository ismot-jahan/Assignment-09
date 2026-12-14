"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { USER_ROLES, type UserRole } from "@/constants";
import { useAuth } from "@/hooks/useAuth";
import { userService } from "@/services/user.service";
import { getErrorMessage } from "@/utils/error";
import { formatDate } from "@/utils/format";
import type { AppUser } from "@/types";
import { DataTable, type Column } from "./DataTable";

interface Props {
  rows: AppUser[];
  loading: boolean;
  onChanged: () => void;
}

export function UsersTable({ rows, loading, onChanged }: Props) {
  const { user: me } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function changeRole(u: AppUser, role: UserRole) {
    setBusyId(u.id);
    try {
      await userService.updateRole(u.id, role);
      toast.success(`${u.name} is now ${role}`);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, "Role change failed"));
    } finally {
      setBusyId(null);
    }
  }

  const columns: Column<AppUser>[] = [
    {
      header: "Name",
      cell: (u) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={u.image ?? undefined} alt={u.name} />
            <AvatarFallback>{u.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="font-medium">{u.name}</span>
        </div>
      ),
    },
    { header: "Email", cell: (u) => u.email },
    {
      header: "Role",
      cell: (u) => (
        <Select
          value={u.role}
          disabled={busyId === u.id || u.id === me?.id} // you can't change your own role
          onValueChange={(v) => changeRole(u, v as UserRole)}
        >
          <SelectTrigger className="w-32 capitalize" aria-label={`Role of ${u.name}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.map((r) => (
              <SelectItem key={r} value={r} className="capitalize">
                {r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    { header: "Registered", cell: (u) => (u.createdAt ? formatDate(u.createdAt) : "N/A") },
  ];

  return (
    <DataTable columns={columns} rows={rows} loading={loading} rowKey={(u) => u.id} emptyTitle="No users found" />
  );
}