import { getToken, removeToken, request } from "./api.js";

export const getMe = async () => (await request("/rpc/me", { method: "POST", body: {} })).json();

export const checkToken = async () => {
  if (!getToken()) {
    return false;
  }

  try {
    await getMe();
    return true;
  } catch (error) {
    if (error.statusCode === 401) {
      removeToken();
    }

    return false;
  }
};
