import { Database, FileSearch, History, Layers, PencilLine, ShieldAlert, SquareTerminal, TableProperties, type LucideIcon } from "lucide-react";

import type { Permission } from "@/lib/api/types";

/** Product modules a developer can be granted, keyed to the contract's permission names. */
export const MODULES: Array<{ permission: Permission; title: string; description: string; icon: LucideIcon }> = [
  { permission: "connection.read", title: "Database connections", description: "See the databases registered for your organization", icon: Database },
  { permission: "schema.read", title: "Schema explorer", description: "Browse schemas, tables, keys and relationships", icon: FileSearch },
  { permission: "query.execute.read", title: "Read-only queries", description: "Run SELECT queries and view results", icon: SquareTerminal },
  { permission: "query.execute.write", title: "Write queries", description: "Run statements that change data", icon: PencilLine },
  { permission: "data.update", title: "Record editing", description: "Update individual records", icon: TableProperties },
  { permission: "data.bulk_update", title: "Bulk updates", description: "Preview and apply multi-row changes", icon: Layers },
  { permission: "production.write", title: "Production write access", description: "Write bundles also apply in production", icon: ShieldAlert },
  { permission: "audit.read", title: "Audit access", description: "Organization audit history", icon: History },
];
