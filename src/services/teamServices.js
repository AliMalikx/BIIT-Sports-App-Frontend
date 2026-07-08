import client from "./baseClient/baseClient";
import { getSessionToken } from "./sessionService";

const CREATE_TEAM_ENDPOINTS = ["/team", "/teams", "/team/create", "/teams/create"];
const SPORT_ENDPOINTS = ["/sport", "/sports"];
const TEAM_ENDPOINTS = ["/team", "/teams"];
const USER_ENDPOINTS = ["/users", "/users/getAllUsers", "/user", "/user/getAllUsers"];
const PLAYER_TEAM_ENDPOINTS = ["/team/player"];
const INVITE_RESPONSE_ENDPOINTS = ["/team"];

export async function createTeam(teamPayload) {
  const token = getSessionToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  let lastError = null;

  for (const endpoint of CREATE_TEAM_ENDPOINTS) {
    try {
      const response = await client.post(endpoint, teamPayload, { headers });
      return response;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error(
      "Team creation endpoint not found on backend. Please confirm your backend route for creating teams."
    );
  }

  throw new Error("Unable to create team.");
}

export async function getSports() {
  let lastError = null;

  for (const endpoint of SPORT_ENDPOINTS) {
    try {
      const response = await client.get(endpoint);
      return response;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error(
      "Sports endpoint not found on backend. Please confirm your backend route for sports."
    );
  }

  throw new Error("Unable to fetch sports.");
}

export async function getUsers() {
  let lastError = null;

  for (const endpoint of USER_ENDPOINTS) {
    try {
      const response = await client.get(endpoint);
      return response;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error(
      "Users endpoint not found on backend. Please confirm your backend user routes."
    );
  }

  throw new Error("Unable to fetch users.");
}

export async function getTeams() {
  let lastError = null;
  for (const endpoint of TEAM_ENDPOINTS) {
    try {
      const response = await client.get(endpoint);
      return response;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error("Teams endpoint not found on backend.");
  }
  throw new Error("Unable to fetch teams.");
}

export async function getUserById(userId) {
  let lastError = null;
  for (const endpoint of ["/users", "/user"]) {
    try {
      const response = await client.get(`${endpoint}/${userId}`);
      return response;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error("User detail endpoint not found on backend.");
  }
  throw new Error("Unable to fetch user details.");
}

export async function getPlayerTeams(userId) {
  let lastError = null;
  for (const endpoint of PLAYER_TEAM_ENDPOINTS) {
    try {
      const response = await client.get(`${endpoint}/${userId}`);
      return response;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error("Player teams endpoint not found on backend.");
  }
  throw new Error("Unable to fetch player teams.");
}

export async function respondToTeamInvite(teamId, userId, status) {
  let lastError = null;
  for (const endpoint of INVITE_RESPONSE_ENDPOINTS) {
    try {
      const response = await client.patch(`${endpoint}/${teamId}/members/${userId}/respond`, { status });
      return response;
    } catch (error) {
      const statusCode = error?.response?.status;
      if (statusCode === 404 || statusCode === 405) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError) {
    throw new Error("Invite response endpoint not found on backend.");
  }
  throw new Error("Unable to respond to invitation.");
}
