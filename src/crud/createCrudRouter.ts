import { Router } from "express";

interface CrudController {
  create: any;
  getList: any;
  getById: any;
  update: any;
  remove: any;
}

export function createCrudRouter(controller: CrudController) {
  const router = Router();

  router.post("/", controller.create);
  router.get("/", controller.getList);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}
