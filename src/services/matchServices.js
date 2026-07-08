import client from "./baseClient/baseClient";

export async function getScheduledMatches(userId, role) {
  const response = await client.get("/match/scheduled", {
    params: {
      userId: userId || undefined,
      role: role || undefined,
    },
  });
  return response;
}

export async function createMatch(payload) {
  const response = await client.post("/match", payload);
  return response;
}

export async function getCompletedMatches(userId, role) {
  const response = await client.get("/match/completed", {
    params: {
      userId: userId || undefined,
      role: role || undefined,
    },
  });
  return response;
}

export async function getOngoingMatches(userId, role) {
  const response = await client.get("/match/ongoing", {
    params: {
      userId: userId || undefined,
      role: role || undefined,
    },
  });
  return response;
}

export async function updateMatch(matchId, payload) {
  const response = await client.put(`/match/${matchId}`, payload);
  return response;
}

export async function getAllMatches() {
  const response = await client.get("/match");
  return response;
}