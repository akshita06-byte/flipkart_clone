import express, { type Express } from "express";
import cors from "cors";
import session from "express-session";
import cookieParser from "cookie-parser";
import router from "./routes";

const app: Express = express();

// Trust proxy - required when deployed behind a reverse proxy (Replit)
// This ensures secure cookies and correct IP detection
app.set("trust proxy", 1);

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const isProduction = process.env.NODE_ENV === "production";

app.use(session({
  secret: process.env.SESSION_SECRET || "flipkart-clone-secret-key-2024",
  resave: false,
  saveUninitialized: false,
  name: "flipkart.sid",
  cookie: {
    secure: isProduction,
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    sameSite: isProduction ? "none" : "lax",
  },
}));

app.use("/api", router);

export default app;
