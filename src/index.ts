import { readFile, writeFile } from 'fs/promises'
import { Elysia } from "elysia"
import { cors } from '@elysiajs/cors'

const app = new Elysia()
  .get("/", async ({ request }) => {
    const url = new URL(request.url, `http://${request.headers.get("host")}`);
    const auth = url.searchParams.get("key");
    if (auth !== await readFile("./auth_key", "utf-8")) return "Nooto Cloud";
    return "Nooto Cloud: Authenticated"
  })
  .post("/pull", async ({ request }) => {
    const url = new URL(request.url, `http://${request.headers.get("host")}`);
    const auth = url.searchParams.get("key");
    if (auth !== await readFile("./auth_key", "utf-8")) return { success: false };
    try {
      const content = await readFile("./data/nooto.json", "utf-8");
      return JSON.parse(content);
    } catch (error) {
      return { success: false };
    }
  })
  .post("/push", async ({ request }) => {
    const url = new URL(request.url, `http://${request.headers.get("host")}`);
    const auth = url.searchParams.get("key");
    if (auth !== await readFile("./auth_key", "utf-8")) return { success: false };
    try {
      const content = await readFile("./data/nooto.json", "utf-8");
      await writeFile("./data/nooto_backup.json", content);
    } catch (error) {
      // nooto.json is not initialized yet, so go on...
    }
    await writeFile("./data/nooto.json", JSON.stringify(await request.json() ?? {}));
    return { success: true };
  })
  .use(cors())
  .listen(9000);

console.log(
  `Nooto Cloud is running at ${app.server?.hostname}:${app.server?.port}`
);
