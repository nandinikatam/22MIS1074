const { Log } = require("../../logging_middleware/logger");

const BASE_URL = "http://4.224.186.213/evaluation-service";
const TOKEN_URL = `${BASE_URL}/auth`;
const NOTIFICATIONS_URL = `${BASE_URL}/notifications`;

const CLIENT_ID = "ec635a97-df63-4b14-9a96-c2d3d610c28b";
const CLIENT_SECRET = "AtVcqtJBeFcdzKnb";
const EMAIL = "sivanandini.k2022@vitstudent.ac.in";
const ROLL_NO = "22MIS1074";
const ACCESS_CODE = "SfFuWg";
const NAME = "Nandini Katam";

// Priority weights
const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

async function getToken() {
  await Log("frontend", "info", "auth", "Fetching auth token");
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: EMAIL,
      name: NAME,
      rollNo: ROLL_NO,
      accessCode: ACCESS_CODE,
      clientID: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
    }),
  });
  const data = await response.json();
  await Log("frontend", "info", "auth", "Auth token fetched successfully");
  return data.access_token;
}

async function fetchNotifications(token) {
  await Log("frontend", "info", "api", "Fetching notifications from API");
  const response = await fetch(NOTIFICATIONS_URL, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  await Log("frontend", "info", "api", `Fetched ${data.notifications.length} notifications`);
  return data.notifications;
}

function scoreNotification(notif) {
  const typeScore = (TYPE_WEIGHT[notif.Type] || 0) * 1_000_000;
  const recency = new Date(notif.Timestamp.replace(" ", "T")).getTime() / 1000;
  return typeScore + recency;
}

async function getTopN(notifications, n = 10) {
  await Log("frontend", "info", "service", `Computing top ${n} priority notifications`);
  const sorted = [...notifications].sort(
    (a, b) => scoreNotification(b) - scoreNotification(a)
  );
  const topN = sorted.slice(0, n);
  await Log("frontend", "info", "service", `Top ${n} notifications selected`);
  return topN;
}

async function main() {
  await Log("frontend", "info", "service", "Priority Inbox service started");

  const token = await getToken();
  const notifications = await fetchNotifications(token);
  const top10 = await getTopN(notifications, 10);

  console.log("\n" + "=".repeat(60));
  console.log("   🔔 TOP 10 PRIORITY NOTIFICATIONS");
  console.log("=".repeat(60));

  top10.forEach((n, i) => {
    console.log(`\n#${i + 1}`);
    console.log(`  Type      : ${n.Type}`);
    console.log(`  Message   : ${n.Message}`);
    console.log(`  Timestamp : ${n.Timestamp}`);
    console.log(`  ID        : ${n.ID}`);
  });

  console.log("\n" + "=".repeat(60));
  await Log("frontend", "info", "service", "Priority Inbox service completed");
}

main();