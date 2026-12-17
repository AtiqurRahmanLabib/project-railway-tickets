"use client"

import * as React from "react"
import {
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  TrainFront,
  X,
} from "lucide-react"

import { createTrain, deleteTrain, updateTrain } from "./actions"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { EmptyState } from "@/components/dashboard/states"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { TrainRow } from "@/lib/dashboard-types"
import { formatDateTime } from "@/lib/format"

type TrainStatus = "scheduled" | "cancelled" | "completed"

type TrainFormState = {
  trainNumber: string
  name: string
  originStationId: string
  destinationStationId: string
  timezone: string
  departureTime: string
  arrivalTime: string
  fareAmount: string
  currency: string
  capacity: string
  status: TrainStatus
}

function emptyForm(): TrainFormState {
  return {
    trainNumber: "",
    name: "",
    originStationId: "",
    destinationStationId: "",
    timezone: "Asia/Dhaka",
    departureTime: "",
    arrivalTime: "",
    fareAmount: "",
    currency: "BDT",
    capacity: "",
    status: "scheduled",
  }
}

function parseAmountMinor(value: string): number | null {
  const trimmed = value.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null
  const [whole, fraction = ""] = trimmed.split(".")
  const wholeNumber = Number(whole)
  if (!Number.isSafeInteger(wholeNumber)) return null
  const amountMinor = wholeNumber * 100 + Number(fraction.padEnd(2, "0"))
  return Number.isSafeInteger(amountMinor) && amountMinor > 0 ? amountMinor : null
}

function parseCapacity(value: string): number | null {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const capacity = Number(trimmed)
  return Number.isSafeInteger(capacity) && capacity >= 1 && capacity <= 10_000
    ? capacity
    : null
}

function localDateTimeToIso(value: string): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function localDateTimeInputValue(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  const pad = (part: number) => String(part).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function trainStatus(value: string): TrainStatus {
  return value === "cancelled" || value === "completed" ? value : "scheduled"
}

function formStateFromTrain(train: TrainRow): TrainFormState {
  return {
    trainNumber: train.trainNumber,
    name: train.name,
    originStationId: train.originStationId,
    destinationStationId: train.destinationStationId,
    timezone: train.timezone,
    departureTime: localDateTimeInputValue(train.departureTime),
    arrivalTime: localDateTimeInputValue(train.arrivalTime),
    fareAmount: (train.fare.amountMinor / 100).toFixed(2),
    currency: train.fare.currency,
    capacity: String(train.capacity),
    status: trainStatus(train.status),
  }
}

const FIELD_LABEL_CLASS = "block text-sm font-medium text-foreground"
const SELECT_CLASS =
  "h-11 w-full rounded-[4px] border border-border bg-card px-3 text-base text-foreground transition-colors outline-none hover:border-input focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50"

const STATUS_OPTIONS: { value: TrainStatus; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
]

export function OperatorTrainsManager({ trains }: { trains: TrainRow[] }) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [editingTrainId, setEditingTrainId] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<TrainFormState>(emptyForm)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [trainToDelete, setTrainToDelete] = React.useState<TrainRow | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [deleteError, setDeleteError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function updateField<K extends keyof TrainFormState>(
    field: K,
    value: TrainFormState[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function openDialog() {
    setEditingTrainId(null)
    setForm(emptyForm())
    setFormError(null)
    setIsDialogOpen(true)
  }

  function openEditDialog(train: TrainRow) {
    setEditingTrainId(String(train._id))
    setForm(formStateFromTrain(train))
    setFormError(null)
    setIsDialogOpen(true)
  }

  function closeDialog() {
    if (isSubmitting) return
    setIsDialogOpen(false)
    setEditingTrainId(null)
    setFormError(null)
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open) {
      closeDialog()
      return
    }
    setFormError(null)
    setIsDialogOpen(true)
  }

  function openDeleteDialog(train: TrainRow) {
    setTrainToDelete(train)
    setDeleteError(null)
  }

  function closeDeleteDialog() {
    if (isDeleting) return
    setTrainToDelete(null)
    setDeleteError(null)
  }

  function handleDeleteDialogOpenChange(open: boolean) {
    if (!open) {
      closeDeleteDialog()
      return
    }
    setDeleteError(null)
  }

  async function handleConfirmDelete() {
    if (!trainToDelete || isDeleting) return
    const target = trainToDelete
    setIsDeleting(true)
    setDeleteError(null)

    try {
      const result = await deleteTrain(String(target._id))
      if (!result.ok) {
        setDeleteError(result.error.detail)
        return
      }

      setTrainToDelete(null)
      setNotice(`Train ${target.trainNumber} (${target.name}) was deleted.`)
    } catch {
      setDeleteError("The train could not be deleted right now. Please try again.")
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    setFormError(null)

    const trainNumber = form.trainNumber.trim()
    const name = form.name.trim()
    const originStationId = form.originStationId.trim()
    const destinationStationId = form.destinationStationId.trim()
    const timezone = form.timezone.trim()
    const currency = form.currency.trim().toUpperCase()

    if (
      !trainNumber ||
      !name ||
      !originStationId ||
      !destinationStationId ||
      !timezone
    ) {
      setFormError("Complete all required train, station, and timezone fields.")
      return
    }
    if (originStationId.toLowerCase() === destinationStationId.toLowerCase()) {
      setFormError("Origin and destination stations must be different.")
      return
    }

    const departureTime = localDateTimeToIso(form.departureTime)
    if (!departureTime) {
      setFormError("Enter a valid departure date and time.")
      return
    }
    const arrivalTime = localDateTimeToIso(form.arrivalTime)
    if (!arrivalTime) {
      setFormError("Enter a valid arrival date and time.")
      return
    }
    if (new Date(arrivalTime).getTime() <= new Date(departureTime).getTime()) {
      setFormError("Arrival time must be after departure time.")
      return
    }

    const amountMinor = parseAmountMinor(form.fareAmount)
    if (amountMinor === null) {
      setFormError("Fare must be a positive amount with up to two decimal places.")
      return
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      setFormError("Currency must be a 3-letter code, such as BDT.")
      return
    }

    const capacity = parseCapacity(form.capacity)
    if (capacity === null) {
      setFormError("Capacity must be a whole number between 1 and 10000.")
      return
    }

    const editingId = editingTrainId
    const payload = {
      trainNumber,
      name,
      originStationId,
      destinationStationId,
      timezone,
      departureTime,
      arrivalTime,
      fare: { amountMinor, currency },
      capacity,
      status: form.status,
    }

    setIsSubmitting(true)
    try {
      const result = editingId
        ? await updateTrain(editingId, payload)
        : await createTrain(payload)

      if (!result.ok) {
        setFormError(result.error.detail)
        return
      }

      setIsDialogOpen(false)
      setEditingTrainId(null)
      setForm(emptyForm())
      setNotice(
        editingId
          ? `Train ${result.train.trainNumber} (${result.train.name}) was updated.`
          : `Train ${result.train.trainNumber} (${result.train.name}) was added.`
      )
    } catch {
      setFormError(
        editingId
          ? "The train could not be updated right now. Please try again."
          : "The train could not be added right now. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const columns: DataTableColumn<TrainRow>[] = [
    {
      header: "Train",
      cell: (row) => (
        <span>
          <span className="font-medium">{row.name}</span>
          <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
            {row.trainNumber}
          </span>
        </span>
      ),
    },
    {
      header: "Route",
      cell: (row) => (
        <span className="font-mono text-xs">
          {row.originStationId} → {row.destinationStationId}
        </span>
      ),
    },
    {
      header: "Departure",
      cell: (row) => formatDateTime(row.departureTime, row.timezone),
    },
    {
      header: "Arrival",
      cell: (row) => formatDateTime(row.arrivalTime, row.timezone),
    },
    {
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: "Actions",
      className: "whitespace-nowrap",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openEditDialog(row)}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => openDeleteDialog(row)}
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            Delete
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 flex items-start gap-3 rounded-xl border border-primary/25 bg-primary/10 p-4 text-sm text-foreground"
        >
          <CircleCheck
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <p className="min-w-0 flex-1 leading-relaxed">{notice}</p>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      )}

      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          {trains.length} {trains.length === 1 ? "train" : "trains"}
        </p>
        <Button
          type="button"
          size="lg"
          className="h-10 px-4"
          onClick={openDialog}
        >
          <Plus aria-hidden="true" className="size-4" />
          Add train
        </Button>
      </div>

      <DataTable
        caption="Assigned trains"
        rows={trains}
        getRowKey={(row) => String(row._id)}
        empty={
          <EmptyState
            icon={TrainFront}
            title="No trains yet"
            description="Use Add train to create your first train."
          />
        }
        columns={columns}
      />

      <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent
          showCloseButton={!isSubmitting}
          className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
          aria-busy={isSubmitting}
        >
          <DialogHeader>
            <DialogTitle>{editingTrainId ? "Edit train" : "Add train"}</DialogTitle>
            <DialogDescription>
              {editingTrainId
                ? "Update this train's details. Departure and arrival are entered in your local time and stored as UTC."
                : "Create a train record. Fields marked by the browser as required must be filled in; departure and arrival are entered in your local time and stored as UTC."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="train-number" className={FIELD_LABEL_CLASS}>
                  Train number
                </label>
                <Input
                  id="train-number"
                  name="trainNumber"
                  value={form.trainNumber}
                  onChange={(event) => updateField("trainNumber", event.target.value)}
                  placeholder="e.g. 214"
                  maxLength={32}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="train-name" className={FIELD_LABEL_CLASS}>
                  Train name
                </label>
                <Input
                  id="train-name"
                  name="name"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Suborno Express"
                  maxLength={120}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="origin-station" className={FIELD_LABEL_CLASS}>
                  Origin station ID
                </label>
                <Input
                  id="origin-station"
                  name="originStationId"
                  value={form.originStationId}
                  onChange={(event) =>
                    updateField("originStationId", event.target.value)
                  }
                  placeholder="e.g. station-dhaka"
                  maxLength={100}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="destination-station" className={FIELD_LABEL_CLASS}>
                  Destination station ID
                </label>
                <Input
                  id="destination-station"
                  name="destinationStationId"
                  value={form.destinationStationId}
                  onChange={(event) =>
                    updateField("destinationStationId", event.target.value)
                  }
                  placeholder="e.g. station-chattogram"
                  maxLength={100}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="train-timezone" className={FIELD_LABEL_CLASS}>
                  Timezone
                </label>
                <Input
                  id="train-timezone"
                  name="timezone"
                  value={form.timezone}
                  onChange={(event) => updateField("timezone", event.target.value)}
                  placeholder="Asia/Dhaka"
                  maxLength={64}
                  required
                  disabled={isSubmitting}
                />
                <p className="text-xs text-muted-foreground">
                  IANA timezone used to display this train&apos;s times.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="train-status" className={FIELD_LABEL_CLASS}>
                  Status
                </label>
                <select
                  id="train-status"
                  name="status"
                  value={form.status}
                  onChange={(event) =>
                    updateField("status", event.target.value as TrainStatus)
                  }
                  disabled={isSubmitting}
                  className={SELECT_CLASS}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="departure-time" className={FIELD_LABEL_CLASS}>
                  Departure
                </label>
                <Input
                  id="departure-time"
                  name="departureTime"
                  type="datetime-local"
                  value={form.departureTime}
                  onChange={(event) =>
                    updateField("departureTime", event.target.value)
                  }
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="arrival-time" className={FIELD_LABEL_CLASS}>
                  Arrival
                </label>
                <Input
                  id="arrival-time"
                  name="arrivalTime"
                  type="datetime-local"
                  value={form.arrivalTime}
                  onChange={(event) => updateField("arrivalTime", event.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="fare-amount" className={FIELD_LABEL_CLASS}>
                  Fare amount
                </label>
                <Input
                  id="fare-amount"
                  name="fareAmount"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={form.fareAmount}
                  onChange={(event) => updateField("fareAmount", event.target.value)}
                  placeholder="e.g. 1250.00"
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="fare-currency" className={FIELD_LABEL_CLASS}>
                  Currency
                </label>
                <Input
                  id="fare-currency"
                  name="currency"
                  value={form.currency}
                  onChange={(event) =>
                    updateField("currency", event.target.value.toUpperCase())
                  }
                  placeholder="BDT"
                  maxLength={3}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="train-capacity" className={FIELD_LABEL_CLASS}>
                  Capacity
                </label>
                <Input
                  id="train-capacity"
                  name="capacity"
                  type="number"
                  min="1"
                  max="10000"
                  step="1"
                  value={form.capacity}
                  onChange={(event) => updateField("capacity", event.target.value)}
                  placeholder="e.g. 500"
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-foreground"
              >
                <CircleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                />
                <p className="min-w-0 leading-relaxed">{formError}</p>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={closeDialog}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" size="lg" disabled={isSubmitting} aria-busy={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      aria-hidden="true"
                      className="size-4 animate-spin"
                    />
                    {editingTrainId ? "Saving…" : "Adding…"}
                  </>
                ) : editingTrainId ? (
                  "Save changes"
                ) : (
                  "Add train"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={trainToDelete !== null}
        onOpenChange={handleDeleteDialogOpenChange}
      >
        <DialogContent
          showCloseButton={!isDeleting}
          className="sm:max-w-md"
          aria-busy={isDeleting}
        >
          <DialogHeader>
            <DialogTitle>Delete train</DialogTitle>
            <DialogDescription>
              {trainToDelete
                ? `Delete ${trainToDelete.name} (${trainToDelete.trainNumber})? This permanently removes the train and cannot be undone.`
                : "Delete this train?"}
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-foreground"
            >
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-destructive"
              />
              <p className="min-w-0 leading-relaxed">{deleteError}</p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={closeDeleteDialog}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="lg"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              aria-busy={isDeleting}
            >
              {isDeleting ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Deleting…
                </>
              ) : (
                "Delete train"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
