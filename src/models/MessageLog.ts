import mongoose, { Schema, Document } from "mongoose";

export interface IMessageLog extends Document {
  phone: string;
  direction: "inbound" | "outbound";
  type: "reminder" | "followup" | "reply"; // what kind of message this is
  content: string;
  timestamp: Date;
  rawPayload?: any;
}

// if (mongoose.models.MessageLog) delete mongoose.models.MessageLog;

const MessageLogSchema: Schema = new Schema({
  phone: { type: String, required: true },
  direction: { type: String, enum: ["inbound", "outbound"], required: true },
  type: {
    type: String,
    enum: ["reminder", "followup", "reply"],
    required: true,
  },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  rawPayload: { type: Schema.Types.Mixed },
});

export default mongoose.models.MessageLog ||
  mongoose.model<IMessageLog>("MessageLog", MessageLogSchema);
