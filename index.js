import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { analyse, chat } from "./controllers/repo.controller.js";

dotenv.config();

const app = express();
app.use(
  cors({
    origin: ["http://localhost:3000"],
  }),
);
app.use(express.json());
app.post("/api/v1/analyze", analyse);
app.post("/api/v1/chat", chat);

app.listen(process.env.PORT || 3001, () => {
  console.log(`Server running on http://localhost:${process.env.PORT || 3001}`);
});
