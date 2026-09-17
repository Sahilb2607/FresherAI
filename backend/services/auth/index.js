import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/connectDB.js";
import router from "./routes/user.routes.js";
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();
const port = process.env.PORT || 6001;

app.use(cookieParser());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello From Auth");
});

app.use("/", router);

app.listen(port, () => {
  console.log(`Auth-Service Running on port ${port}`);
  connectDB();
});
