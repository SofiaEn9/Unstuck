import { expect, test as base, type BrowserContext } from "@playwright/test";
import { secretKey } from "../support/fake-supabase.mjs";

const database = "http://127.0.0.1:54998";

export async function logIn(context: BrowserContext, person: { email: string; name?: string; roles?: string[]; saveProgress?: boolean }) {
  const cookie = await (await fetch(database + "/test/user", { method: "POST", body: JSON.stringify(person) })).json();
  await context.addCookies([{ ...cookie, url: "http://127.0.0.1:3100" }]);
}
export async function table(name: string): Promise<Record<string, unknown>[]> {
  return (await fetch(`${database}/test/table?name=${name}`)).json();
}
export async function callDatabase(name: string, body: object) {
  await fetch(`${database}/rest/v1/rpc/${name}`, { method: "POST", headers: { apikey: secretKey }, body: JSON.stringify(body) });
}

// Every test also fails if the page reports an error, such as a script
// blocked by the site's own security policy.
export const test = base.extend<{ noErrors: void }>({
  noErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error" && !message.text().includes("404")) errors.push(message.text()); });
    await use();
    expect(errors).toEqual([]);
  }, { auto: true }],
});
export { expect };
