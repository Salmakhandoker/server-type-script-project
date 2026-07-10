import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { mongoClient } from "./db.js";
const db = mongoClient.db();
export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client: mongoClient,
    }),
    emailAndPassword: {
        enabled: true,
    },
    advanced: {
        trustedProxyHeaders: true,
    },
});
