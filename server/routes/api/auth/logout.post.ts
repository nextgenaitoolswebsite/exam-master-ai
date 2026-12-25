import { defineHandler } from "nitro";

export default defineHandler(async () => {
  // In a stateless JWT setup, logout is handled client-side by removing the token.
  // This endpoint can be used to invalidate server-side sessions if needed.
  return {
    statusCode: 200,
    body: { message: "Logged out successfully" },
  };
});
