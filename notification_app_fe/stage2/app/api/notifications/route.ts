import { NextRequest, NextResponse } from "next/server";

const BASE_URL = "http://4.224.186.213/evaluation-service";

async function getToken() {
  const response = await fetch(`${BASE_URL}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "sivanandini.k2022@vitstudent.ac.in",
      name: "Nandini Katam",
      rollNo: "22MIS1074",
      accessCode: "SfFuWg",
      clientID: "ec635a97-df63-4b14-9a96-c2d3d610c28b",
      clientSecret: "AtVcqtJBeFcdzKnb",
    }),
  });
  const data = await response.json();
  return data.access_token;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "10";
    const page = searchParams.get("page") || "1";
    const notification_type = searchParams.get("notification_type") || "";

    const token = await getToken();

    const params = new URLSearchParams({ limit, page });
    if (notification_type) params.set("notification_type", notification_type);

    const response = await fetch(
      `${BASE_URL}/notifications?${params.toString()}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const data = await response.json();
    console.log("API Response:", JSON.stringify(data).slice(0, 200));
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications", notifications: [] },
      { status: 500 }
    );
  }
}