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
  user: {
    additionalFields: {
      avatar: { type: "string", required: false, defaultValue: "" },
      bloodGroup: { type: "string", required: true },
      district: { type: "string", required: true },
      upazila: { type: "string", required: true },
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
