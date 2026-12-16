export const apiAddress = "http://127.0.0.1:3000";
const tokenKey = "token";

export const getToken = () => localStorage.getItem(tokenKey);

export const saveToken = (token) => localStorage.setItem(tokenKey, token);

export const removeToken = () => localStorage.removeItem(tokenKey);

const databaseErrors = {
  23503: "Запись связана с другими данными или выбранное значение уже удалено.",
  23505: "Такая запись уже существует.",
  23514: "Данные не соответствуют ограничениям таблицы.",
};

const getTotal = (response) => {
  const total = response.headers.get("Content-Range")?.split("/")[1];
  return total && /^\d+$/.test(total) ? Number(total) : null;
};

export const request = async (path, { method = "GET", params, body, prefer, signal, authenticate = true } = {}) => {
  const query = params ? "?" + new URLSearchParams(params) : "";
  const headers = { Accept: "application/json" };
  const token = authenticate ? getToken() : null;

  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (prefer) {
    headers.Prefer = prefer;
  }

  let response;

  try {
    response = await fetch(apiAddress + path + query, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    throw new Error("Не удалось подключиться к API. Проверьте, запущен ли PostgREST.", { cause: error });
  }

  if (!response.ok) {
    const details = await response.json().catch(() => ({}));

    const authError =
      path === "/rpc/login" && details?.code === "28000" ? (details?.message ?? "Ошибка авторизации.") : undefined;

    const error = new Error(
      authError ??
        databaseErrors[details?.code] ??
        (response.status === 403 ? "У вашей роли нет прав на это действие." : details?.message) ??
        "Ошибка API (HTTP " + response.status + ").",
    );

    error.statusCode = response.status;
    error.total = getTotal(response);

    throw error;
  }

  return response;
};

export const sendAuth = async (username, password) =>
  (await request("/rpc/login", { method: "POST", body: { username, password }, authenticate: false })).json();

export const listPage = async (path, { params, page, pageSize, signal }) => {
  try {
    const response = await request(path, {
      params: { ...params, limit: pageSize, offset: (page - 1) * pageSize },
      prefer: "count=exact",
      signal,
    });
    return { items: await response.json(), total: getTotal(response) };
  } catch (error) {
    if (error.statusCode === 416 && error.total !== null) {
      return { items: [], total: error.total };
    }

    throw error;
  }
};

export const listAll = async (path, params, signal) => {
  const items = [];
  let hasMore = true;

  while (hasMore) {
    // Сервер может ограничивать размер ответа независимо от limit.
    // oxlint-disable-next-line no-await-in-loop
    const response = await request(path, { params: { ...params, limit: 250, offset: items.length }, signal });
    // oxlint-disable-next-line no-await-in-loop
    const batch = await response.json();
    items.push(...batch);
    hasMore = batch.length > 0;
  }

  return items;
};

export const saveRow = async (path, method, body, params) => {
  const response = await request(path, { method, body, params, prefer: "return=representation" });
  const [row] = await response.json();

  if (!row) {
    throw new Error("Запись больше недоступна. Обновите список.");
  }

  return row;
};
