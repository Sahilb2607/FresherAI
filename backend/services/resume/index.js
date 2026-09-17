import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/connectDB.js";
import route from "./routes/resume.routes.js";
dotenv.config();

const app = express();
const port = process.env.PORT || 6002;

app.use(express.json());
app.use("/",route)
app.get("/", (req, res) => {
  res.send("Hello From Resume-Service");
});

app.listen(port, () => {
  console.log(`Resume-Service Running on port ${port}`);
  connectDB();
});
