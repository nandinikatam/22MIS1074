export interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

export async function fetchNotifications(opts: {
  limit?: number;
  page?: number;
  notification_type?: string;
} = {}): Promise<Notification[]> {
  const params = new URLSearchParams();
  if (opts.limit) params.set("limit", String(opts.limit));
  if (opts.page) params.set("page", String(opts.page));
  if (opts.notification_type) params.set("notification_type", opts.notification_type);

  const response = await fetch(`/api/notifications?${params.toString()}`);
  const data = await response.json();
  return data.notifications ?? [];
}

const TYPE_WEIGHT: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

export function scoreNotification(n: Notification): number {
  const typeScore = (TYPE_WEIGHT[n.Type] ?? 0) * 1_000_000;
  const recency = new Date(n.Timestamp.replace(" ", "T")).getTime() / 1000;
  return typeScore + recency;
}

export function getTopN(notifications: Notification[], n: number): Notification[] {
  return [...notifications]
    .sort((a, b) => scoreNotification(b) - scoreNotification(a))
    .slice(0, n);
}