import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  // Keep Better Auth on the origin that served this page. A build-time
  // NEXT_PUBLIC_SITE_URL value can otherwise point deployed sign-in requests
  // back at localhost.
  baseURL: typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  plugins: [inferAdditionalFields({
    user: {
      avatar: { type: "string" },
      bloodGroup: { type: "string" },
      district: { type: "string" },
      upazila: { type: "string" },
      role: { type: "string", required: false },
      status: { type: "string", required: false },
    },
  })],
});
