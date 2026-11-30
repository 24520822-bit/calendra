import type { RequestHandler } from "express";

import { contactSchema } from "../schemas/contact.schema";
import * as staff from "../services/staff.service";
import { successResponse } from "../utils/api-response";

export const listStaff: RequestHandler = async (_req, res) => {
  res.json(successResponse(await staff.listStaff()));
};

export const createStaff: RequestHandler = async (req, res) => {
  const employee = await staff.createStaff(contactSchema.parse(req.body));
  res.status(201).json(successResponse(employee));
};
