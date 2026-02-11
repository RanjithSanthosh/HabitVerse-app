import mongoose, { Schema, Document } from "mongoose";

export interface IReminder extends Document {
  phone: string;
  title: string;
  reminderTime: string; // HH:mm
  message: string;
  followUpTime?: string; // HH:mm
  followUpMessage?: string;
  isActive: boolean;
  createdAt: Date;
}

// Ensure model is deleted if modifying schema during dev
// if (mongoose.models.Reminder) delete mongoose.models.Reminder;

const ReminderSchema: Schema = new Schema({
  phone: { type: String, required: true },
  title: { type: String, required: true },
  reminderTime: { type: String, required: true }, // Format HH:mm (24h)
  message: { type: String, required: true },
  followUpTime: { type: String }, // Optional, Format HH:mm (24h)
  followUpMessage: { type: String }, // Optional
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Reminder ||
  mongoose.model<IReminder>("Reminder", ReminderSchema);
