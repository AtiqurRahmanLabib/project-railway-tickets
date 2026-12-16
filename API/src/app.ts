import express, { type Express, type NextFunction, type Request, type Response } from "express";
import router from "./modules/routes/index.ts";
import { sendProblem } from "./lib/problem.ts";

const app: Express = express();

app.use(express.json());
app.use("/api/v1", router);

app.get("/", (_req: Request, res: Response) => {
  res.send("Hello World!");
});

app.use((req: Request, res: Response) => {
  return sendProblem(req, res, {
    status: 404,
    code: "NOT_FOUND",
    title: "Not found",
    detail: "No route matches this path.",
  });
});

// Every non-2xx response uses the approved problem-details envelope.
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }
  console.error("Unhandled request error", err);
  return sendProblem(req, res, {
    status: 500,
    code: "INTERNAL_ERROR",
    title: "Internal server error",
    detail: "We could not complete that request right now. Please try again.",
    retryable: true,
  });
});

export default app;
