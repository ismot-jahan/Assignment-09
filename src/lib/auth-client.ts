import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

// No baseURL: Better Auth now runs in this same Next.js app
// (src/app/api/auth/[...all]/route.ts), so the client talks to its own origin.
export const authClient = createAuthClient({
  plugins: [
    jwtClient(), // still exposes authClient.token() (JWT/JWKS endpoints)
    inferAdditionalFields({
      user: {
        // Optional at signup — the server fills in defaults (role = "customer").
        role: { type: "string", required: false },
        phone: { type: "string", required: false },
        address: { type: "string", required: false },
      },
    }),
  ],
});
