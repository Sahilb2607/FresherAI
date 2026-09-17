import express from "express";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { getCurrentUser } from "./controllers/user.controllers.js";
import { isAuth } from "./middleware/isAuth.js";
import { proxyWithHeaders } from "./utils/proxyWithHeader.js";
dotenv.config();
const app = express();
const port = process.env.PORT || 6000;
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(morgan("dev"));
app.use(cookieParser());
app.use("/api/auth", proxy(process.env.AUTH_SERVICE_URI));
app.get("/api/me", isAuth, getCurrentUser);
app.use(
  "/api/resume",
  isAuth,
  proxyWithHeaders(process.env.RESUME_SERVICE_URI),
);
app.use(
  "/api/interview",
  isAuth,
  proxyWithHeaders(process.env.INTERVIEW_SERVICE_URI),
);
app.use(
  "/api/roadmap",
  isAuth,
  proxyWithHeaders(process.env.ROADMAP_SERVICE_URL),
);
app.use(
  "/api/billing",
  isAuth,
  proxyWithHeaders(process.env.BILLING_SERVICE_URL),
);
app.get("/", (req, res) => {
  res.send("Hello From Gateway");
});

app.listen(port, () => {
  console.log(`Gateway Running on port ${port}`);
});
