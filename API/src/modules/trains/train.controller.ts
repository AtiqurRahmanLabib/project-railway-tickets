import { ObjectId } from "mongodb";
import type { Request, Response } from "express";

import { sendProblem } from "../../lib/problem.ts";
import trainService from "./train.service.ts";
import { validateCreateTrainInput } from "./train.validation.ts";

function parseTrainIdParam(value: unknown): ObjectId | null {
  if (typeof value !== "string" || !/^[a-f0-9]{24}$/i.test(value)) {
    return null;
  }
  return new ObjectId(value);
}

function sendTrainNotFound(req: Request, res: Response) {
  return sendProblem(req, res, {
    status: 404,
    code: "TRAIN_NOT_FOUND",
    title: "Train not found",
    detail: "No train matches that id.",
  });
}

const getAllTrains = async (req: Request, res: Response) => {
  const trains = await trainService.loadAllTrains();
  res.send({ data: trains });
};

const createTrain = async (req: Request, res: Response) => {
  const parsed = validateCreateTrainInput(req.body);
  if (!parsed.ok) {
    return sendProblem(req, res, {
      status: 400,
      code: "VALIDATION_FAILED",
      title: "Validation failed",
      detail: parsed.detail,
    });
  }

  const result = await trainService.createTrain(parsed.value, req.user!.id);
  if (!result.ok) {
    return sendProblem(req, res, {
      status: 409,
      code: "TRAIN_NUMBER_EXISTS",
      title: "Train number already exists",
      detail: "A train with that train number already exists.",
    });
  }

  return res.status(201).json({ data: result.train });
};

const updateTrain = async (req: Request, res: Response) => {
  const trainId = parseTrainIdParam(req.params.trainId);
  if (!trainId) {
    return sendTrainNotFound(req, res);
  }

  const parsed = validateCreateTrainInput(req.body);
  if (!parsed.ok) {
    return sendProblem(req, res, {
      status: 400,
      code: "VALIDATION_FAILED",
      title: "Validation failed",
      detail: parsed.detail,
    });
  }

  const result = await trainService.updateTrain(
    { id: req.user!.id, role: req.user!.role },
    trainId,
    parsed.value
  );
  if (!result.ok) {
    if (result.reason === "TRAIN_NUMBER_EXISTS") {
      return sendProblem(req, res, {
        status: 409,
        code: "TRAIN_NUMBER_EXISTS",
        title: "Train number already exists",
        detail: "A train with that train number already exists.",
      });
    }
    return sendTrainNotFound(req, res);
  }

  return res.json({ data: result.train });
};

const deleteTrain = async (req: Request, res: Response) => {
  const trainId = parseTrainIdParam(req.params.trainId);
  if (!trainId) {
    return sendTrainNotFound(req, res);
  }

  const result = await trainService.deleteTrain(
    { id: req.user!.id, role: req.user!.role },
    trainId
  );
  if (!result.ok) {
    return sendTrainNotFound(req, res);
  }

  return res.status(204).end();
};

export default { getAllTrains, createTrain, updateTrain, deleteTrain };
