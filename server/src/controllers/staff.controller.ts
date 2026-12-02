import type { RequestHandler } from "express";

import { createContactSchema } from "../schemas/contact.schema";
import { databaseIdParam } from "../schemas/id.schema";
import * as staff from "../services/staff.service";
import { successResponse } from "../utils/api-response";

export const listStaff: RequestHandler = async (_req, res) => {
  res.json(successResponse(await staff.listStaff()));
};

export const createStaff: RequestHandler = async (req, res) => {
  const employee = await staff.createStaff(createContactSchema.parse(req.body));
  res.status(201).json(successResponse(employee));
};

export const deleteStaff: RequestHandler = async (req, res) => {
  res.json(
    successResponse(
      await staff.deleteStaff(databaseIdParam.parse(req.params.id)),
    ),
  );
};
