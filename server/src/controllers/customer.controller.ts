import type { RequestHandler } from "express";

import {
  createCustomerSchema,
  customerIdSchema,
  customerQuerySchema,
  customerSchema,
} from "../schemas/customer.schema";
import * as customers from "../services/customer.service";
import { successResponse } from "../utils/api-response";

export const listCustomers: RequestHandler = async (req, res) => {
  const { customers: data, meta } = await customers.listCustomers(
    customerQuerySchema.parse(req.query),
  );
  res.json(successResponse(data, undefined, meta));
};

export const createCustomer: RequestHandler = async (req, res) => {
  const customer = await customers.createCustomer(
    createCustomerSchema.parse(req.body),
  );
  res.status(201).json(successResponse(customer));
};

export const getCustomer: RequestHandler = async (req, res) => {
  const customer = await customers.getCustomer(
    customerIdSchema.parse(req.params.id),
  );
  res.json(successResponse(customer));
};

export const updateCustomer: RequestHandler = async (req, res) => {
  const id = customerIdSchema.parse(req.params.id);
  const customer = await customers.updateCustomer(
    id,
    customerSchema.parse(req.body),
  );
  res.json(successResponse(customer));
};

export const deleteCustomer: RequestHandler = async (req, res) => {
  const result = await customers.deleteCustomer(
    customerIdSchema.parse(req.params.id),
  );
  res.json(successResponse(result));
};

export const listCustomerAppointments: RequestHandler = async (req, res) => {
  const history = await customers.listCustomerAppointments(
    customerIdSchema.parse(req.params.id),
  );
  res.json(successResponse(history));
};
