import { db } from "../../config/db.ts";

export interface Payment {
  _id: string;
  bookingId: string;

  provider: string;
  providerTransactionId: string;
  providerValidationId: string;

  status: "pending" | "completed" | "failed" | "refunded";

  amount: {
    amountMinor: number;
    currency: string;
  };

  receivedAt: Date | null;

  createdAt: Date;
  updatedAt: Date;
}

export const paymentCollection = db.collection<Payment>('payments');
