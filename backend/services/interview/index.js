import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/connectDB.js";
import interviewRouter from "./routes/interview.route.js";
dotenv.config();

const app = express();
const port = process.env.PORT || 6003;

app.use(express.json());
app.use("/", interviewRouter);
app.get("/", (req, res) => {
  res.send("Hello From Interview-Service");
});

app.listen(port, () => {
  console.log(`Interview-Service Running on port ${port}`);
  connectDB();
});
