import fs from "fs";
import path from "path";
import mongoose, { Model } from "mongoose";

export function loadModels(): Record<string, Model<any>> {
  const modelsDir = path.join(__dirname, "..", "models");
  const files = fs.readdirSync(modelsDir);
  const models: Record<string, Model<any>> = {};

  files
    .filter((file) => file.endsWith(".ts") || file.endsWith(".js"))
    .forEach((file) => {
      const fullPath = path.join(modelsDir, file);
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const imported = require(fullPath);
      const candidate = imported.default || imported;

      if (candidate && candidate.prototype instanceof mongoose.Model) {
        const model: Model<any> = candidate;
        models[model.modelName] = model;
      } else if (candidate && candidate.modelName) {
        models[candidate.modelName] = candidate as Model<any>;
      }
    });

  return models;
}
