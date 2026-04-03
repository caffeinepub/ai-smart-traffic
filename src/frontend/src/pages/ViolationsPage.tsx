import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, Filter } from "lucide-react";
import { useState } from "react";
import type { Violation } from "../types";
import {
  Variant_verified_pending_dismissed,
  Variant_wrong_way_red_light_no_stop_speeding,
} from "../types";

interface ViolationsPageProps {
  violations: Violation[];
}

type FilterType = "all" | "verified" | "pending" | "dismissed";

const VIOLATION_LABELS: Record<string, string> = {
  [Variant_wrong_way_red_light_no_stop_speeding.speeding]: "🚗 Speeding",
  [Variant_wrong_way_red_light_no_stop_speeding.red_light]: "🔴 Red Light",
  [Variant_wrong_way_red_light_no_stop_speeding.wrong_way]: "⬆️ Wrong Way",
  [Variant_wrong_way_red_light_no_stop_speeding.no_stop]: "⛔ No Stop",
};

function formatTimestamp(ts: bigint): string {
  try {
    const ms = Number(ts) / 1_000_000;
    return new Date(ms).toLocaleString();
  } catch {
    return "—";
  }
}

export default function ViolationsPage({ violations }: ViolationsPageProps) {
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = violations.filter((v) =>
    filter === "all" ? true : v.status === filter,
  );

  const counts = {
    all: violations.length,
    verified: violations.filter(
      (v) => v.status === Variant_verified_pending_dismissed.verified,
    ).length,
    pending: violations.filter(
      (v) => v.status === Variant_verified_pending_dismissed.pending,
    ).length,
    dismissed: violations.filter(
      (v) => v.status === Variant_verified_pending_dismissed.dismissed,
    ).length,
  };

  return (
    <div data-ocid="violations.page" className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertCircle
            className="w-5 h-5"
            style={{ color: "oklch(0.62 0.22 25)" }}
          />
          <h2 className="text-lg font-bold tracking-wider">
            VIOLATION RECORDS
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <Filter
            className="w-4 h-4"
            style={{ color: "oklch(0.55 0.01 240)" }}
          />
          {(
            [
              { key: "all", label: `All (${counts.all})` },
              { key: "verified", label: `Verified (${counts.verified})` },
              { key: "pending", label: `Pending (${counts.pending})` },
              { key: "dismissed", label: `Dismissed (${counts.dismissed})` },
            ] as const
          ).map(({ key, label }) => (
            <Button
              key={key}
              data-ocid={`violations.filter.${key}.button`}
              size="sm"
              onClick={() => setFilter(key)}
              className="text-xs h-7"
              style={{
                backgroundColor:
                  filter === key ? "oklch(0.72 0.18 145 / 0.2)" : "transparent",
                color:
                  filter === key
                    ? "oklch(0.72 0.18 145)"
                    : "oklch(0.55 0.01 240)",
                border:
                  filter === key
                    ? "1px solid oklch(0.72 0.18 145 / 0.5)"
                    : "1px solid oklch(0.28 0.01 240)",
              }}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: "oklch(0.16 0.008 240)",
          border: "1px solid oklch(0.28 0.01 240)",
        }}
      >
        <ScrollArea className="h-[520px]">
          <Table data-ocid="violations.table">
            <TableHeader>
              <TableRow style={{ borderColor: "oklch(0.22 0.01 240)" }}>
                {["#", "Plate", "Type", "Location", "Time", "Status"].map(
                  (h) => (
                    <TableHead
                      key={h}
                      style={{
                        color: "oklch(0.55 0.01 240)",
                        fontSize: "11px",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {h}
                    </TableHead>
                  ),
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <div
                      data-ocid="violations.empty_state"
                      className="text-center py-10 text-sm"
                      style={{ color: "oklch(0.45 0.01 240)" }}
                    >
                      No violations found
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((v, idx) => (
                  <TableRow
                    key={Number(v.id)}
                    data-ocid={`violations.item.${idx + 1}`}
                    style={{ borderColor: "oklch(0.20 0.008 240)" }}
                    className="hover:bg-accent/30 transition-colors"
                  >
                    <TableCell
                      className="text-xs font-mono"
                      style={{ color: "oklch(0.45 0.01 240)" }}
                    >
                      {Number(v.id)}
                    </TableCell>
                    <TableCell
                      className="text-xs font-mono font-bold"
                      style={{ color: "oklch(0.85 0.01 220)" }}
                    >
                      {v.vehiclePlate}
                    </TableCell>
                    <TableCell
                      className="text-xs"
                      style={{ color: "oklch(0.75 0.01 220)" }}
                    >
                      {VIOLATION_LABELS[v.violationType] ?? v.violationType}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className="text-xs uppercase"
                        style={{
                          backgroundColor: "oklch(0.55 0.18 260 / 0.15)",
                          color: "oklch(0.65 0.15 260)",
                          border: "1px solid oklch(0.55 0.18 260 / 0.4)",
                        }}
                      >
                        {v.location}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.01 240)" }}
                    >
                      {formatTimestamp(v.timestamp)}
                    </TableCell>
                    <TableCell>
                      {v.status ===
                        Variant_verified_pending_dismissed.verified && (
                        <Badge
                          style={{
                            backgroundColor: "oklch(0.72 0.18 145 / 0.15)",
                            color: "oklch(0.72 0.18 145)",
                            border: "1px solid oklch(0.72 0.18 145 / 0.4)",
                          }}
                        >
                          Verified
                        </Badge>
                      )}
                      {v.status ===
                        Variant_verified_pending_dismissed.pending && (
                        <Badge
                          style={{
                            backgroundColor: "oklch(0.78 0.20 75 / 0.15)",
                            color: "oklch(0.78 0.20 75)",
                            border: "1px solid oklch(0.78 0.20 75 / 0.4)",
                          }}
                        >
                          Pending
                        </Badge>
                      )}
                      {v.status ===
                        Variant_verified_pending_dismissed.dismissed && (
                        <Badge
                          style={{
                            backgroundColor: "oklch(0.35 0.01 240 / 0.5)",
                            color: "oklch(0.55 0.01 240)",
                            border: "1px solid oklch(0.45 0.01 240 / 0.4)",
                          }}
                        >
                          Dismissed
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    </div>
  );
}
