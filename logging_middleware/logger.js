const BASE_URL = "http://4.224.186.213/evaluation-service";

const CLIENT_ID = "ec635a97-df63-4b14-9a96-c2d3d610c28b";
const CLIENT_SECRET = "AtVcqtJBeFcdzKnb";
const EMAIL = "sivanandini.k2022@vitstudent.ac.in";
const ROLL_NO = "22MIS1074";
const ACCESS_CODE = "SfFuWg";
const NAME = "Nandini Katam";

let authToken = null;

async function getToken() {
  if (authToken) return authToken;

  const response = await fetch(`${BASE_URL}/auth`, {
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
  authToken = data.access_token;
  return authToken;
}

async function Log(stack, level, package_, message) {
  try {
    const token = await getToken();

    const response = await fetch(`${BASE_URL}/logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        stack: stack,
        level: level,
        package: package_,
        message: message,
      }),
    });

    const data = await response.json();
    console.log(`[LOG SENT] ${level} | ${package_} | ${message}`);
    return data;
  } catch (error) {
    console.error("Logging failed:", error.message);
  }
}

module.exports = { Log };