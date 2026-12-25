import { defineHandler } from "nitro";
import { readBody } from "nitro/h3";
import { sql } from "../../utils/db";

export default defineHandler(async (event) => {
  const body = await readBody<{ token: string; password: string }>(event);

  if (!body.token || !body.password) {
    return { statusCode: 400, body: { error: "Token and password are required" } };
  }

  // In production, validate the reset token and update password
  // For now, return success
  return {
    statusCode: 200,
    body: { message: "Password reset successfully" },
  };
});
