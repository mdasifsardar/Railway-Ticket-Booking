"use client"

import { useActionState } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { updateUserRole } from "./actions"

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Dhaka",
})

const roleStyles = {
  passenger: "bg-muted text-muted-foreground",
  operator: "bg-secondary text-secondary-foreground",
  admin: "bg-primary/10 text-primary",
}

const selectClassName =
  "h-8 rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function initials(name) {
  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
}

function RoleBadge({ role }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        roleStyles[role]
      )}
    >
      {role}
    </span>
  )
}

function RoleForm({ user }) {
  const [state, formAction, isPending] = useActionState(updateUserRole, {
    status: "idle",
  })

  return (
    <form action={formAction} className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <input type="hidden" name="userId" value={user.id} />
        <select
          name="role"
          defaultValue={user.role}
          aria-label={`Role for ${user.name}`}
          className={selectClassName}
        >
          <option value="passenger">Passenger</option>
          <option value="operator">Operator</option>
          <option value="admin">Admin</option>
        </select>
        <Button
          type="submit"
          size="sm"
          disabled={isPending}
          className="cursor-pointer"
        >
          {isPending ? "Saving\u2026" : "Save"}
        </Button>
      </div>

      {state.message ? (
        <p
          role="status"
          className={cn(
            "text-xs",
            state.status === "success" ? "text-success" : "text-destructive"
          )}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  )
}

export function UsersTable({ users, currentUserId }) {
  if (users.length === 0) {
    return (
      <p className="rounded-xl border border-dashed bg-background p-8 text-center text-sm text-muted-foreground">
        No users yet.
      </p>
    )
  }

  return (
    <section className="overflow-hidden rounded-xl border bg-background">
      <Table className="min-w-[46rem]">
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="px-4">User</TableHead>
            <TableHead className="px-4">Role</TableHead>
            <TableHead className="px-4">Joined</TableHead>
            <TableHead className="px-4">Change role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="px-4 py-3 whitespace-normal">
                <div className="flex items-center gap-3">
                  <Avatar size="sm">
                    <AvatarFallback className="bg-primary/10 text-[0.7rem] font-semibold text-primary">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </TableCell>

              <TableCell className="px-4 py-3">
                <RoleBadge role={user.role} />
              </TableCell>

              <TableCell className="px-4 py-3 text-muted-foreground">
                {user.createdAt
                  ? dateFormatter.format(new Date(user.createdAt))
                  : "\u2014"}
              </TableCell>

              <TableCell className="px-4 py-3 whitespace-normal">
                {user.id === currentUserId ? (
                  <span className="text-xs text-muted-foreground">
                    This is your account
                  </span>
                ) : (
                  // Keyed by role so the select resets after a save.
                  <RoleForm key={`${user.id}-${user.role}`} user={user} />
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  )
}
