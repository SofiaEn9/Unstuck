import { createHash } from "node:crypto";
import { callDatabase, expect, table, test } from "./setup";

test("a feeling on the home page leads to a toolkit that stays saved", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Low & Drained" }).click();
  await expect(page.getByText("Step 2 of 3")).toBeVisible();
  await page.getByRole("button", { name: "Managing stress" }).click();
  await page.getByRole("button", { name: "5 minutes" }).click();
  await page.getByRole("button", { name: "Save this toolkit" }).click();
  await page.getByRole("link", { name: "Open toolkit" }).click();
  await expect(page).toHaveURL("/toolkit/pause-and-reset");
  await page.reload();
  await expect(page.getByRole("button", { name: "Remove from saved" })).toBeVisible();
  await page.goto("/progress");
  await expect(page.locator("#saved").getByRole("link", { name: "Pause & reset" })).toBeVisible();
});

test("today's plan is still there after closing the page", async ({ page }) => {
  await page.goto("/daily-rhythm");
  await page.getByLabel("My priority today").fill("Finish the brief");
  await page.getByRole("button", { name: "Save priority" }).click();
  await page.getByLabel("I’ve finished my priority").check();
  await page.reload();
  await expect(page.getByText("Finish the brief")).toBeVisible();
  await expect(page.getByLabel("Priority done. Nice work.")).toBeChecked();
});

test("the focus timer counts down to the end", async ({ page }) => {
  await page.clock.install();
  await page.goto("/focus");
  await page.getByRole("button", { name: "15 minutes" }).click();
  await page.getByRole("button", { name: "Start focus" }).click();
  await page.clock.runFor(60_000);
  await expect(page.getByRole("timer")).toHaveText(/^1[34]:/);
  await page.clock.runFor(14 * 60_000 + 1000);
  await expect(page.getByText("Your countdown is complete.")).toBeVisible();
});

test("search finds a toolkit from any page", async ({ page }) => {
  await page.goto("/guides");
  await page.getByRole("button", { name: "Search tools" }).click();
  await page.getByLabel("Find a toolkit").fill("setting boundaries");
  await page.getByRole("dialog").getByRole("link", { name: /^Setting boundaries/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Setting boundaries");
});

test("feedback on a toolkit reaches the database", async ({ page }) => {
  await page.goto("/toolkit/managing-stress");
  await page.getByRole("button", { name: "Have a suggestion for this toolkit?" }).click();
  await page.getByLabel("Your message").fill("More examples please");
  await page.getByRole("button", { name: "Send feedback" }).click();
  await expect(page.getByText("Thank you. Your feedback has been sent.")).toBeVisible();
  expect(await table("toolkit_feedback")).toContainEqual(expect.objectContaining({ toolkit_id: "stress", message: "More examples please" }));
});

test("an emailed newsletter link subscribes only after pressing the button", async ({ page }) => {
  const token = "t".repeat(43), email = "newsletter@example.com";
  await callDatabase("request_newsletter_confirmation", { p_email: email, p_first_name: "Ada", p_token_hash: createHash("sha256").update(token).digest("hex") });
  await page.goto("/newsletter/confirm?token=" + token);
  expect(await table("newsletter_subscribers")).not.toContainEqual(expect.objectContaining({ email }));
  await page.getByRole("button", { name: "Confirm subscription" }).click();
  await expect(page.getByText(/You’re subscribed/)).toBeVisible();
  expect(await table("newsletter_subscribers")).toContainEqual(expect.objectContaining({ email }));
});

test("logging in opens Google's page", async ({ page }) => {
  await page.route("**/auth/v1/authorize**", route => route.fulfill({ contentType: "text/html", body: "Google login" }));
  await page.goto("/");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("button", { name: "Continue with Google" }).click();
  await expect(page.getByText("Google login")).toBeVisible();
  expect(new URL(page.url()).searchParams.get("redirect_to")).toBe("http://127.0.0.1:3100/auth/callback");
});

for (const path of ["/", "/tools", "/check-in", "/focus", "/quick-reset", "/daily-rhythm", "/guides", "/progress", "/settings", "/privacy-policy", "/terms", "/cookies"]) {
  test(`${path} opens without errors`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });
}

test("unknown pages, share images and old links work", async ({ page, request }) => {
  expect((await page.goto("/nothing-here"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  expect((await request.get("/toolkit/managing-stress/opengraph-image")).headers()["content-type"]).toBe("image/png");
  await page.goto("/my-kit");
  await expect(page).toHaveURL("/progress#saved");
});
