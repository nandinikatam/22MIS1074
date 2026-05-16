"use client";
import { useEffect, useState } from "react";
import {
  Box, Typography, Chip, CircularProgress, Alert,
  Card, CardContent, AppBar, Toolbar,
  Button, Slider
} from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { useReadState } from "../../lib/useReadState";
import { useRouter } from "next/navigation";

interface Notification {
  ID: string;
  Type: "Placement" | "Result" | "Event";
  Message: string;
  Timestamp: string;
}

const TYPE_WEIGHT: Record<string, number> = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function scoreNotification(n: Notification): number {
  const typeScore = (TYPE_WEIGHT[n.Type] ?? 0) * 1_000_000;
  const recency = new Date(n.Timestamp.replace(" ", "T")).getTime() / 1000;
  return typeScore + recency;
}

function getTopN(notifications: Notification[], n: number): Notification[] {
  return [...notifications]
    .sort((a, b) => scoreNotification(b) - scoreNotification(a))
    .slice(0, n);
}

const TYPE_COLOR: Record<string, "error" | "warning" | "info"> = {
  Placement: "error",
  Result: "warning",
  Event: "info",
};

export default function PriorityPage() {
  const [all, setAll] = useState<Notification[]>([]);
  const [topN, setTopN] = useState<number>(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isRead, markAsRead } = useReadState();
  const router = useRouter();

  useEffect(() => {
    async function loadAll() {
      try {
        const pages = [1, 2, 3, 4, 5];
        const results = await Promise.all(
          pages.map(p =>
            fetch(`/api/notifications?limit=10&page=${p}`)
              .then(r => r.json())
              .then(d => d.notifications ?? [])
          )
        );
        setAll(results.flat());
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const prioritized = getTopN(all, topN);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#fff8e1" }}>
      {/* Navbar */}
      <AppBar position="sticky" elevation={2} sx={{ bgcolor: "#e65100" }}>
        <Toolbar>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexGrow: 1 }}>
            <StarIcon sx={{ color: "white" }} />
            <Typography variant="h6" fontWeight={700} color="white">
              Priority Inbox
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<NotificationsIcon />}
            onClick={() => router.push("/")}
            sx={{
              bgcolor: "#1a237e",
              "&:hover": { bgcolor: "#283593" },
              fontWeight: 700,
              borderRadius: 3
            }}
          >
            All Notifications
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ maxWidth: 700, mx: "auto", p: 3 }}>
        <Typography variant="h5" fontWeight={700} mb={1} color="#e65100">
          Top Priority Notifications
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Sorted by importance — Placement → Result → Event
        </Typography>

        {/* Slider */}
        <Box sx={{ mb: 3, p: 2, bgcolor: "#fff", borderRadius: 2, boxShadow: 1 }}>
          <Typography gutterBottom fontWeight={600}>
            Show Top <b style={{ color: "#e65100" }}>{topN}</b> Notifications
          </Typography>
          <Slider
            value={topN}
            min={5}
            max={20}
            step={5}
            marks={[
              { value: 5, label: "5" },
              { value: 10, label: "10" },
              { value: 15, label: "15" },
              { value: 20, label: "20" },
            ]}
            onChange={(_, v) => setTopN(v as number)}
            sx={{ width: 300, color: "#e65100" }}
          />
        </Box>

        {loading && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}>
            <CircularProgress sx={{ color: "#e65100" }} />
            <Typography>Loading priority notifications...</Typography>
          </Box>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {!loading && !error && prioritized.length === 0 && (
          <Alert severity="info">No notifications found!</Alert>
        )}

        {!loading && !error && prioritized.map((n, i) => (
          <Card
            key={n.ID}
            onClick={() => markAsRead(n.ID)}
            elevation={isRead(n.ID) ? 0 : 2}
            sx={{
              mb: 2,
              cursor: "pointer",
              borderLeft: isRead(n.ID)
                ? "4px solid #e0e0e0"
                : n.Type === "Placement"
                ? "4px solid #f44336"
                : n.Type === "Result"
                ? "4px solid #ff9800"
                : "4px solid #2196f3",
              bgcolor: isRead(n.ID) ? "#fafafa" : "white",
              borderRadius: 2,
              transition: "all 0.2s",
              "&:hover": { boxShadow: 4, transform: "translateY(-2px)" }
            }}
          >
            <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: "flex", gap: 1, mb: 1, flexWrap: "wrap", alignItems: "center" }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      #{i + 1}
                    </Typography>
                    <Chip
                      label={n.Type}
                      color={TYPE_COLOR[n.Type]}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                    {!isRead(n.ID) && (
                      <Chip
                        label="UNREAD"
                        size="small"
                        sx={{ bgcolor: "#fff3e0", color: "#e65100", fontWeight: 700 }}
                      />
                    )}
                  </Box>
                  <Typography
                    variant="body1"
                    fontWeight={isRead(n.ID) ? 400 : 700}
                    color={isRead(n.ID) ? "text.secondary" : "text.primary"}
                  >
                    {n.Message}
                  </Typography>
                </Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ whiteSpace: "nowrap", ml: 2 }}
                >
                  {n.Timestamp}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}