import express from "express";
import { getSuggestions } from "../controllers/suitabilityController.js";

const router = express.Router();

router.post("/", getSuggestions);

export default router;