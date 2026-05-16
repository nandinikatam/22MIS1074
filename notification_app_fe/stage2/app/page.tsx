"use client";
import { useEffect, useState, useCallback } from "react";
import {
  Box, Typography, Chip, CircularProgress, Alert,
  ToggleButtonGroup, ToggleButton, Card,
  CardContent, Pagination, AppBar, Toolbar, Button, Badge
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import StarIcon from "@mui/icons-material/Star";
import { fetchNotifications, Notification } from "../lib/api";
import { useReadState } from "../lib/useReadState";
import { useRouter } from "next/navigation";

const TYPE_COLOR: Record<string, "error" | "warning" | "info"> = {
  Placement: "error",
  Result: "warning",
  Event: "info",
};

export default function AllNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { isRead, markAsRead } = useReadState();
  const router = useRouter();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchNotifications({
        limit: 10,
        page,
        notification_type: filter || undefined,
      });
      setNotifications(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => { load(); }, [load]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f2f5" }}>
      {/* Navbar */}
      <AppBar position="sticky" elevation={2} sx={{ bgcolor: "#1a237e" }}>
        <Toolbar>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexGrow: 1 }}>
            <NotificationsIcon sx={{ color: "white" }} />
            <Typography variant="h6" fontWeight={700} color="white">
              Campus Notifications
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<StarIcon />}
            onClick={() => router.push("/priority")}
            sx={{
              bgcolor: "#ff9800",
              "&:hover": { bgcolor: "#f57c00" },
              fontWeight: 700,
              borderRadius: 3
            }}
          >
            Priority Inbox
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ maxWidth: 700, mx: "auto", p: 3 }}>
        <Typography variant="h5" fontWeight={700} mb={1} color="#1a237e">
          All Notifications
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Click on a notification to mark it as read
        </Typography>

        {/* Filter Buttons */}
        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={(_, v) => { setFilter(v ?? ""); setPage(1); }}
          sx={{ mb: 3, flexWrap: "wrap", gap: 1 }}
        >
          {["", "Placement", "Result", "Event"].map(type => (
            <ToggleButton
              key={type}
              value={type}
              sx={{
                borderRadius: "20px !important",
                px: 3,
                fontWeight: 600,
                border: "2px solid #1a237e !important",
                "&.Mui-selected": {
                  bgcolor: "#1a237e",
                  color: "white",
                  "&:hover": { bgcolor: "#283593" }
                }
              }}
            >
              {type === "" ? "All" : type}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {/* Loading */}
        {loading && (
          <Box display="flex" justifyContent="center" mt={5}>
            <CircularProgress sx={{ color: "#1a237e" }} />
          </Box>
        )}

        {/* Error */}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Empty */}
        {!loading && !error && notifications.length === 0 && (
          <Alert severity="info">No notifications found!</Alert>
        )}

        {/* Notification Cards */}
        {!loading && !error && notifications.map(n => (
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
              transition: "all 0.2s",
              borderRadius: 2,
              "&:hover": {
                boxShadow: 4,
                transform: "translateY(-2px)"
              }
            }}
          >
            <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: "flex", gap: 1, mb: 1, flexWrap: "wrap", alignItems: "center" }}>
                    <Chip
                      label={n.Type}
                      color={TYPE_COLOR[n.Type]}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                    {!isRead(n.ID) && (
                      <Chip
                        label="NEW"
                        size="small"
                        sx={{ bgcolor: "#e3f2fd", color: "#1565c0", fontWeight: 700 }}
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

        {/* Pagination */}
        {!loading && (
          <Box mt={3} sx={{ display: "flex", justifyContent: "center" }}>
            <Pagination
              count={10}
              page={page}
              onChange={(_, v) => setPage(v)}
              color="primary"
              shape="rounded"
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}