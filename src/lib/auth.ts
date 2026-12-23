import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const authSecret = process.env.BETTER_AUTH_SECRET;

if (!mongoUri) throw new Error("MONGODB_URI is required by Better Auth");
if (!authSecret) throw new Error("BETTER_AUTH_SECRET is required by Better Auth");

const client = new MongoClient(mongoUri, { appName: "red-thread-better-auth", maxPoolSize: 10 });
const database = client.db(process.env.MONGODB_DB || undefined);

export const auth = betterAuth({
  appName: "Red Thread",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: authSecret,
  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://redthread-client-rubaeitferdous.vercel.app",
  ],
  database: mongodbAdapter(database, { client }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      mapProfileToUser: (profile) => ({
        avatar: typeof profile.picture === "string" ? profile.picture : "",
      }),
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies the email it returns. Let Google OAuth link a matching
      // email/password account even if password registration did not verify it.
      // The trusted Google identity supplies the verified-email proof.
      requireLocalEmailVerified: false,
      trustedProviders: ["google"],
    },
  },
  user: {
    additionalFields: {
      avatar: { type: "string", required: false, defaultValue: "" },
      // Optional so Google sign-ups can be created; collected on /complete-profile.
      bloodGroup: { type: "string", required: false, defaultValue: "" },
      district: { type: "string", required: false, defaultValue: "" },
      upazila: { type: "string", required: false, defaultValue: "" },
      role: {
        type: ["donor", "volunteer", "admin"],
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: ["active", "blocked"],
        required: false,
        defaultValue: "active",
        input: false,
      },
    },
  },
});
