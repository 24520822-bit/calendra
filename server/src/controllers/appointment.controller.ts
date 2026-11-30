import type { RequestHandler } from "express";

import {
  appointmentQuerySchema,
  appointmentSchema,
  appointmentStatusSchema,
} from "../schemas/appointment.schema";
import { databaseIdParam } from "../schemas/id.schema";
import * as appointments from "../services/appointment.service";
import { successResponse } from "../utils/api-response";

export const listAppointments: RequestHandler = async (req, res) => {
  const data = await appointments.listAppointments(
    appointmentQuerySchema.parse(req.query),
  );
  res.json(successResponse(data));
};

export const createAppointment: RequestHandler = async (req, res) => {
  const data = await appointments.createAppointment(
    appointmentSchema.parse(req.body),
  );
  res.status(201).json(successResponse(data));
};

export const getAppointment: RequestHandler = async (req, res) => {
  const data = await appointments.getAppointment(
    databaseIdParam.parse(req.params.id),
  );
  res.json(successResponse(data));
};

export const updateAppointment: RequestHandler = async (req, res) => {
  const id = databaseIdParam.parse(req.params.id);
  const data = await appointments.updateAppointment(
    id,
    appointmentSchema.parse(req.body),
  );
  res.json(successResponse(data));
};

export const cancelAppointment: RequestHandler = async (req, res) => {
  const data = await appointments.transitionAppointment(
    databaseIdParam.parse(req.params.id),
    "cancelled",
  );
  res.json(successResponse(data));
};

export const transitionAppointment: RequestHandler = async (req, res) => {
  const id = databaseIdParam.parse(req.params.id);
  const { status } = appointmentStatusSchema.parse(req.body);
  res.json(
    successResponse(await appointments.transitionAppointment(id, status)),
  );
};
