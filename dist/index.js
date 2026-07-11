import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./lib/db.js";
import { auth } from "./lib/auth.js";
import { toNodeHandler } from "better-auth/node";
import propertyRouter from "./routes/property.js";
dotenv.config();
const app = express();
const port = process.env.PORT || 5000;
// Connect to MongoDB**
await connectDB();
// CORS configuration,,
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"]
}));
// Better Auth route handler (mounted before express.json() to avoid conflicts)
app.all("/api/auth/*", toNodeHandler(auth));
// Express body parsers (only applied to standard routes)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Routes
app.use("/api/properties", propertyRouter);
app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date() });
});
// app.listen(port, () => {
//     console.log(`Server is running on port ${port}`);
// });
export default app;
