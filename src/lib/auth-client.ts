import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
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
