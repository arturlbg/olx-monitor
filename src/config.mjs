import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

dotenv.config({ path: path.join(projectRoot, ".env") });

export const config = {
  projectRoot,
  databaseUrl: process.env.DATABASE_URL,
  geckoApiToken: process.env.GECKO_API_TOKEN,
  geckoEndpoint: "https://api.geckoapi.com.br/v1/extract",
  olxListingUrl: "https://www.olx.com.br/celulares?q=iphone&sf=1&opst=2&o=1",
  requestTimeoutMs: 90_000
};

export function assertConfig() {
  if (!config.databaseUrl) {
    throw new Error("DATABASE_URL não está configurado no arquivo .env ou no ambiente do processo.");
  }

  if (!config.geckoApiToken) {
    throw new Error("GECKO_API_TOKEN não está configurado no ambiente do processo.");
  }
}
