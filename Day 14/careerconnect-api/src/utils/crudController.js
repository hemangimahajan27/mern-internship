import ApiError from "./ApiError.js";
import asyncHandler from "./asyncHandler.js";

// Controllers translate HTTP <-> service calls. All five (or six) handlers look the same for every
// resource, so they are generated from the service. Business rules stay in the services.
//
// A service provides: list(query), getById(id), create(body), update(id, body), remove(id)
// and optionally replace(id, body).
export default function createController(service, label) {
  const notFound = () => ApiError.notFound(`${label} not found`);

  return {
    list: asyncHandler(async (req, res) => {
      const { items, pagination } = await service.list(req.query);
      res.status(200).json({ success: true, count: items.length, data: items, pagination });
    }),

    getOne: asyncHandler(async (req, res) => {
      const item = await service.getById(req.resourceId);
      if (!item) throw notFound();
      res.status(200).json({ success: true, data: item });
    }),

    create: asyncHandler(async (req, res) => {
      const item = await service.create(req.body);
      res.status(201).json({ success: true, data: item });
    }),

    replace: asyncHandler(async (req, res) => {
      const item = await service.replace(req.resourceId, req.body);
      if (!item) throw notFound();
      res.status(200).json({ success: true, data: item });
    }),

    update: asyncHandler(async (req, res) => {
      const item = await service.update(req.resourceId, req.body);
      if (!item) throw notFound();
      res.status(200).json({ success: true, data: item });
    }),

    remove: asyncHandler(async (req, res) => {
      const item = await service.remove(req.resourceId);
      if (!item) throw notFound();
      res.status(200).json({ success: true, message: `${label} deleted successfully`, data: item });
    }),
  };
}
