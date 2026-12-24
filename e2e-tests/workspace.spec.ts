import { expect, test } from "@playwright/test";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jS0sAAAAASUVORK5CYII=", "base64");

test("signed-out visitors cannot access the workspace or its records", async ({ page }) => {
  const response = await page.request.get("/api/workspace");
  expect(response.status()).toBe(401);
  await page.goto("/app/scan");
  await expect(page).toHaveURL(/\/auth\/sign-in$/);
  await expect(page.getByRole("heading", { name: "ExamMaster AI" })).toBeVisible();
});

test("create an organization, see its examination, and preview scan pages", async ({ page, baseURL }) => {
  const email = process.env.DYAD_TEST_USER_EMAIL;
  const password = process.env.DYAD_TEST_USER_PASSWORD;
  test.skip(!email || !password, "This flow requires a Dyad-provisioned Neon test user.");
  test.setTimeout(60_000);
  page.setDefaultTimeout(8_000);
  const origin = new URL(baseURL!).origin;
  const signIn = await page.request.post("/api/auth/sign-in/email", {
    headers: { origin, referer: `${origin}/` }, data: { email, password, rememberMe: false },
  });
  expect(signIn.ok(), `Neon sign-in returned ${signIn.status()}`).toBeTruthy();
  const workspace = await page.request.get("/api/workspace");
  expect(workspace.ok(), `Workspace session check returned ${workspace.status()}`).toBeTruthy();

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Create your organization" })).toBeVisible();
  await page.getByLabel("Organization name").fill("ExamMaster test workspace");
  await page.getByRole("button", { name: "Create organization" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await page.getByRole("button", { name: "Examinations", exact: true }).click();
  await page.getByRole("button", { name: "Create Examination", exact: true }).click();
  const form = page.getByRole("dialog");
  await form.getByPlaceholder("e.g. Mid Term Examination").fill("Geometry Assessment");
  await form.getByPlaceholder("School/College Name").fill("ExamMaster test workspace");
  await form.getByPlaceholder("e.g. Grade 10").fill("Grade 10");
  await form.getByText("Select subject", { exact: true }).click();
  await page.getByRole("option", { name: "Mathematics", exact: true }).click();
  await form.locator('input[name="exam_date"]').fill("2026-11-15");
  await form.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Geometry Assessment", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Geometry Assessment", { exact: true })).toBeVisible();

  const student = await page.request.post("/api/students", { headers: { origin }, data: { name: "Test Student", class_grade: "Grade 10", roll_number: "101" } });
  expect(student.ok()).toBeTruthy();
  await page.getByRole("button", { name: "Scan", exact: true }).click();
  await page.getByLabel("Answer sheet images").setInputFiles([
    { name: "first.png", mimeType: "image/png", buffer: png }, { name: "second.png", mimeType: "image/png", buffer: png },
  ]);
  const preview = page.getByRole("region", { name: "Page preview" });
  await expect(preview.getByRole("listitem")).toHaveCount(2);
  await page.getByRole("button", { name: "Move page 2 up" }).click();
  await expect(preview.getByRole("listitem").first()).toContainText("second.png");
  await page.getByRole("button", { name: "Rotate page 1 preview" }).click();
  await expect(page.getByAltText("Scan of page 1")).toHaveCSS("transform", "matrix(0, 1, -1, 0, 0, 0)");
  await page.getByRole("button", { name: "Remove page 2" }).click();
  await page.getByLabel("Examination", { exact: true }).selectOption({ label: "Geometry Assessment" });
  await page.getByLabel("Student", { exact: true }).selectOption({ label: "Test Student · 101" });
  await page.getByRole("button", { name: "Upload answer sheet" }).click();
  await expect(page.getByText("Answer sheet saved · 1 page")).toBeVisible();
  const link = page.getByRole("region", { name: "Recent uploads" }).getByRole("link", { name: "Page 1" });
  await expect(link).toBeVisible();
  const path = (await link.getAttribute("href"))!;
  const image = await page.request.get(path);
  expect(image.headers()["content-type"]).toBe("image/png");
  expect(await image.body()).toEqual(png);
  const anonymous = await page.context().browser()!.newContext();
  try { expect((await anonymous.request.get(`${origin}${path}`)).status()).toBe(401); }
  finally { await anonymous.close(); }
});
