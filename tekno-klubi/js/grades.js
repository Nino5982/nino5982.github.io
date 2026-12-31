// Set this only to the deployed teacher-owned Apps Script web app.
const endpoint = "";
export const connected = Boolean(endpoint);
export async function loadRecords(code, signal) {
  if (!connected) throw Error();
  const response = await fetch(endpoint, {
    method: "POST",
    body: new URLSearchParams({ code }),
    credentials: "omit",
    cache: "no-store",
    referrerPolicy: "no-referrer",
    signal,
  });
  if (!response.ok) throw Error();
  const data = await response.json();
  if (data.unavailable) throw Error();
  if (!data.ok) return null;
  if (!Array.isArray(data.records)) throw Error();
  return data;
}
