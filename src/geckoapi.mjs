import { config } from "./config.mjs";

export async function fetchOlxPlp() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.requestTimeoutMs);

  try {
    const response = await fetch(config.geckoEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.geckoApiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        target: "olx.com.br",
        type: "plp",
        url: config.olxListingUrl
      }),
      signal: controller.signal
    });

    const raw = await response.text();
    let payload;
    try {
      payload = raw ? JSON.parse(raw) : null;
    } catch {
      throw new Error(`GeckoAPI retornou JSON inválido (HTTP ${response.status}).`);
    }

    if (!response.ok) {
      const code = payload?.errorCode || payload?.code || "UNKNOWN_ERROR";
      throw new Error(`GeckoAPI rejeitou a coleta (HTTP ${response.status}, ${code}).`);
    }

    return payload;
  } finally {
    clearTimeout(timeout);
  }
}
