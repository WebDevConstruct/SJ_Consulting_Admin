

const STYLES = {
  owner: "bg-amber-100 text-amber-800 border-amber-300",
  admin: "bg-blue-100 text-blue-800 border-blue-300",
  pending: "bg-gray-100 text-gray-600 border-gray-300",
} as const;

export function AdminRoleBadge({ role, pending = false }: { role: "owner" | "admin"; pending?: boolean }) {

  if (!role) return null;
  const key = pending ? "pending" : role;
  const label = pending ? "Pending" : role === "owner" ? "Owner" : "Admin";

  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${STYLES[key]}`}>
      {label}
    </span>
  );
}