import { auth } from "../lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
export async function authenticationMiddleware(req, res, next) {
    try {
        const session = await auth.api.getSession({
            headers: fromNodeHeaders(req.headers),
        });
        if (!session || !session.user) {
            return res.status(401).json({ error: "Unauthorized: Please log in." });
        }
        req.user = session.user;
        req.session = session.session;
        next();
    }
    catch (error) {
        console.error("Auth middleware error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
