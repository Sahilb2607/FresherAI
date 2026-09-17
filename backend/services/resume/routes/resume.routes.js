import { Router } from "express";
import { upload } from "../middleware/multer.js";
import { getResume, uploadResume } from "../controllers/resume.controllers.js";

const route = Router();

route.post("/upload", upload.single("resume"), uploadResume);
route.get("/get-resume", getResume);

export default route;
