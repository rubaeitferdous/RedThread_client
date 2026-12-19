export async function getApiToken(): Promise<string> {
  const response = await fetch("/api/token", { method: "POST", cache: "no-store" });
  if (!response.ok) throw new Error("Could not create an API session.");
  const payload = (await response.json()) as { token: string };
  if (!payload.token) throw new Error("The API did not return a session token.");
  return payload.token;
}

