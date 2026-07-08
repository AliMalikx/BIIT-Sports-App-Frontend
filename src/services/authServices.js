import { getRequest, postRequest } from "./baseRequests/baseRequests";
import { setSession } from "./sessionService";

function resolveUserFromPayload(payload, emailFallback) {
  return (
    payload?.user ||
    payload?.data?.user ||
    payload?.data ||
    (payload?.name || payload?.email
      ? {
          name: payload?.name,
          email: payload?.email || emailFallback,
          avatar: payload?.avatar || null,
        }
      : null)
  );
}

function resolveTokenFromPayload(payload) {
  return (
    payload?.token ||
    payload?.accessToken ||
    payload?.data?.token ||
    payload?.data?.accessToken ||
    null
  );
}

export async function login(email, password) {
  try {
    const response = await postRequest("/auth/login", { email, password });

    const payload = response?.data ?? response;
    const isSuccess = response?.status >= 200 && response?.status < 300;

    if (payload || isSuccess) {
      setSession({
        user: resolveUserFromPayload(payload, email) ?? { email },
        token: resolveTokenFromPayload(payload),
        loggedInAt: new Date().toISOString(),
      });
    }

    return response;
  } catch (error) {
    console.error("Error logging in user:", error);
    throw error;
  }
}

export async function register(name, arid_no, age, email, password, role, gender) {
  try {
    const response = await postRequest('/auth/register', 
      name,
      arid_no,
      age,
      email,
      password,
      role,
      gender
    );
    return response;
  } catch (error) {
    console.error("Error registering user:", error);
    throw error;
  }
}