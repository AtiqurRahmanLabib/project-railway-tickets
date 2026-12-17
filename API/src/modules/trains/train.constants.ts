export const TRAIN_STATUSES = ["scheduled", "cancelled", "completed"] as const

export type TrainStatus = (typeof TRAIN_STATUSES)[number]
