import { Request, Response } from "express";
import { FilterQuery, Model } from "mongoose";

type AnyModel = Model<any>;

function parseValueByType(type: string, raw: string) {
  switch (type) {
    case "Number":
      return Number(raw);
    case "Boolean":
      return raw === "true" || raw === "1";
    case "Date":
      return new Date(raw);
    default:
      return raw;
  }
}

function buildFilters(model: AnyModel, query: Request["query"]): FilterQuery<any> {
  const filters: FilterQuery<any> = {};
  const schemaPaths = model.schema.paths;

  // Global search on all string fields via ?q=
  const q = query.q as string | undefined;
  if (q) {
    const or: FilterQuery<any>[] = [];
    Object.entries(schemaPaths).forEach(([pathName, schemaType]) => {
      // @ts-ignore
      const instance = schemaType.instance as string;
      if (instance === "String") {
        or.push({
          [pathName]: { $regex: q, $options: "i" },
        });
      }
    });
    if (or.length > 0) {
      filters.$or = or;
    }
  }

  Object.entries(schemaPaths).forEach(([pathName, schemaType]) => {
    if (pathName === "__v") return;

    // @ts-ignore
    const instance = schemaType.instance as string;

    const baseVal = query[pathName];
    if (baseVal !== undefined) {
      if (instance === "String") {
        (filters as any)[pathName] = { $regex: String(baseVal), $options: "i" };
      } else {
        (filters as any)[pathName] = parseValueByType(instance, String(baseVal));
      }
    }

    const operators = ["gt", "gte", "lt", "lte", "ne", "in"] as const;
    operators.forEach((op) => {
      const key = `${pathName}__${op}`;
      const rawVal = query[key];
      if (rawVal === undefined) return;

      const current = ((filters as any)[pathName] ||= {});
      if (op === "in") {
        const values = String(rawVal)
          .split(",")
          .map((v) => parseValueByType(instance, v.trim()));
        current.$in = values;
      } else {
        current[`$${op}`] = parseValueByType(instance, String(rawVal));
      }
    });
  });

  return filters;
}

export function createCrudController(model: AnyModel) {
  const create = async (req: Request, res: Response) => {
    try {
      const doc = await model.create(req.body);
      res.status(201).json(doc);
    } catch (err: any) {
      console.error(err);
      res.status(400).json({ message: err.message || "Failed to create document" });
    }
  };

  const getList = async (req: Request, res: Response) => {
    try {
      const page = Number(req.query.page || 1);
      const limit = Number(req.query.limit || 20);
      const skip = (page - 1) * limit;

      const filters = buildFilters(model, req.query);
      const sort = (req.query.sort as string | undefined) || "-createdAt";

      const [items, total] = await Promise.all([
        model.find(filters).sort(sort).skip(skip).limit(limit),
        model.countDocuments(filters),
      ]);

      res.json({
        data: items,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ message: err.message || "Failed to fetch documents" });
    }
  };

  const getById = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const doc = await model.findById(id);
      if (!doc) {
        return res.status(404).json({ message: "Not found" });
      }
      res.json(doc);
    } catch (err: any) {
      console.error(err);
      res.status(400).json({ message: err.message || "Failed to fetch document" });
    }
  };

  const update = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const doc = await model.findByIdAndUpdate(id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!doc) {
        return res.status(404).json({ message: "Not found" });
      }
      res.json(doc);
    } catch (err: any) {
      console.error(err);
      res.status(400).json({ message: err.message || "Failed to update document" });
    }
  };

  const remove = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const doc = await model.findByIdAndDelete(id);
      if (!doc) {
        return res.status(404).json({ message: "Not found" });
      }
      res.json({ message: "Deleted successfully" });
    } catch (err: any) {
      console.error(err);
      res.status(400).json({ message: err.message || "Failed to delete document" });
    }
  };

  return {
    create,
    getList,
    getById,
    update,
    remove,
  };
}
