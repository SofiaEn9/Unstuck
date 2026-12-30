import { expect, logIn, table, test } from "./setup";

test("a member turns on saving, finishes an exercise, sees it and deletes it", async ({ page, context }) => {
  await logIn(context, { email: "member@example.com", name: "Ada Lovelace" });
  await page.goto("/toolkit/pause-and-reset");
  await page.getByRole("button", { name: "Finish exercise" }).click();
  await page.getByRole("button", { name: "Save my progress" }).click();
  await page.getByRole("group", { name: "Did this help?" }).getByRole("button", { name: "Yes" }).click();
  await expect(page.getByText("Thanks, your answer is saved.")).toBeVisible();

  await page.goto("/progress");
  await expect(page.getByText("1 exercise finished")).toBeVisible();
  await page.getByRole("button", { name: "Delete all my progress" }).click();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await expect(page.getByText("Your progress starts with one check-in")).toBeVisible();
  expect(await table("practice_entries")).toEqual([]);
});

test("items saved before login move into the account", async ({ page, context }) => {
  await page.goto("/tools");
  await page.getByRole("button", { name: "Save Managing stress" }).click();
  await logIn(context, { email: "mover@example.com" });
  await page.goto("/progress");
  await expect(page.getByText(/are kept in your account/)).toBeVisible();
  await expect(page.locator("#saved").getByRole("link", { name: "Managing stress" })).toBeVisible();
  await expect.poll(() => table("saved_items")).toContainEqual(expect.objectContaining({ toolkit_id: "stress" }));
});

test("a member changes their name and logs out", async ({ page, context }) => {
  await logIn(context, { email: "namer@example.com", name: "Old Name" });
  await page.goto("/settings");
  await page.getByRole("button", { name: "Edit name" }).click();
  await page.getByLabel("Name", { exact: true }).fill("New Name");
  await page.getByRole("button", { name: "Save name" }).click();
  await page.getByLabel("Open profile menu for New Name").click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});

test("members cannot open the admin area", async ({ page, context }) => {
  await logIn(context, { email: "curious@example.com" });
  await page.goto("/admin/users");
  await expect(page.getByText("Log in with an admin account to see users.")).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  expect((await page.request.get("/api/admin/subscribers")).status()).toBe(403);
});

test("an admin publishes a toolkit and removes it again", async ({ page, context }) => {
  await logIn(context, { email: "boss@example.com", roles: ["member", "admin"] });
  await page.goto("/admin/toolkits");
  await page.getByRole("button", { name: /Add toolkit|Create toolkit|New toolkit/ }).click();
  const values = { Title: "Test toolkit", "URL slug": "test-toolkit", "Short description": "D", "Activity name": "A", Overview: "O", Scenario: "S", "Suggested script": "P", "Key takeaway": "T", "Step 1": "Do it", "Tip 1 title": "Tip", "Tip text": "Text" };
  for (const [label, value] of Object.entries(values)) await page.getByLabel(label, { exact: true }).fill(value);
  for (const box of await page.locator("fieldset").last().locator("textarea").all()) await box.fill("Example");
  await page.getByRole("button", { name: /^Save/ }).click();
  await expect(page.getByText("Toolkit created.")).toBeVisible();

  await page.goto("/toolkit/test-toolkit");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Test toolkit");

  await page.goto("/admin/toolkits");
  await page.getByRole("row", { name: /Test toolkit/ }).getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: /Confirm/ }).click();
  await expect(page.getByText("Toolkit deleted.")).toBeVisible();
  expect((await page.request.get("/toolkit/test-toolkit")).status()).toBe(404);
});
