import mongoose, { Schema, Document } from "mongoose";

export interface IReminderExecution extends Document {
  reminderId: mongoose.Types.ObjectId;
  phone: string;
  date: string; // YYYY-MM-DD
  status: "pending" | "sent" | "replied" | "completed";
  sentAt?: Date;
  replyReceivedAt?: Date;
  followUpStatus: "pending" | "sent" | "cancelled_by_user" | "skipped";
  followUpSentAt?: Date;
}

// if (mongoose.models.ReminderExecution) delete mongoose.models.ReminderExecution;

const ReminderExecutionSchema: Schema = new Schema({
  reminderId: { type: Schema.Types.ObjectId, ref: "Reminder", required: true },
  phone: { type: String, required: true },
  date: { type: String, required: true }, // Date string in specific timezone (IST)
  status: {
    type: String,
    enum: ["pending", "sent", "replied", "completed"],
    default: "pending",
  },
  sentAt: { type: Date },
  replyReceivedAt: { type: Date },
  followUpStatus: {
    type: String,
    enum: ["pending", "sent", "cancelled_by_user", "skipped"],
    default: "pending",
  },
  followUpSentAt: { type: Date },
});

// Compound index for unique execution per day per reminder
ReminderExecutionSchema.index({ reminderId: 1, date: 1 }, { unique: true });

export default mongoose.models.ReminderExecution ||
  mongoose.model<IReminderExecution>(
    "ReminderExecution",
    ReminderExecutionSchema,
  );
