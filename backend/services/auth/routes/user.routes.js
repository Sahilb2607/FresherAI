import { Router } from "express";
import {
  addCoins,
  GoogleAuth,
  logOut,
  useInterviewCoins,
} from "../controllers/user.controllers.js";

const router = Router();

router.post("/login", GoogleAuth);
router.get("/logout", logOut);
router.post("/add-coins",addCoins)
router.post("/use-coins", useInterviewCoins);
export default router;
