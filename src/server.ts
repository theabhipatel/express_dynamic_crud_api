import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectToDatabase } from "./config/db";
import { loadModels } from "./loaders/modelLoader";
import { createCrudController } from "./crud/createCrudController";
import { createCrudRouter } from "./crud/createCrudRouter";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

const PORT = process.env.PORT || 4000;

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

async function bootstrap() {
  await connectToDatabase();

  const models = loadModels();

  Object.entries(models).forEach(([name, model]) => {
    const controller = createCrudController(model);
    const router = createCrudRouter(controller);
    const basePath = `/api/${name.toLowerCase()}`;
    console.log(`Registering CRUD routes for ${name} at ${basePath}`);
    app.use(basePath, router);
  });

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
