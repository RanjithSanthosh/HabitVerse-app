import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Reminder from "@/models/Reminder";
import ReminderExecution from "@/models/ReminderExecution";
import MessageLog from "@/models/MessageLog";
import { sendWhatsAppMessage } from "@/lib/twilio";
import {
  getCurrentDateStr,
  getCurrentTimeStr,
  isTimeBeforeOrEqual,
  isTimeAfterOrEqual,
} from "@/lib/time";

// Force dynamic - this function runs every minute
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("Authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await dbConnect();

  const nowTime = getCurrentTimeStr();
  const dateStr = getCurrentDateStr();

  const logs = [];

  try {
    // --- Step A: Send Initial Reminders ---
    const reminders = await Reminder.find({ isActive: true });

    for (const reminder of reminders) {
      // Check if time to send (current time >= reminder time)
      // Usually we check if it matches the minute, but to be robust against missed crons, we check >=
      // AND checks if not already sent today.

      if (isTimeAfterOrEqual(nowTime, reminder.reminderTime)) {
        // Check if execution exists
        const existing = await ReminderExecution.findOne({
          reminderId: reminder._id,
          date: dateStr,
        });

        if (!existing) {
          // Send Reminder
          try {
            await sendWhatsAppMessage(reminder.phone, reminder.message);

            // Create Execution
            await ReminderExecution.create({
              reminderId: reminder._id,
              phone: reminder.phone,
              date: dateStr,
              status: "sent",
              sentAt: new Date(),
              followUpStatus: "pending",
            });

            // Log
            await MessageLog.create({
              phone: reminder.phone,
              direction: "outbound",
              type: "reminder",
              content: reminder.message,
              timestamp: new Date(),
            });

            logs.push(
              `Sent reminder for ${reminder.title} to ${reminder.phone}`,
            );
          } catch (err: any) {
            console.error(`Failed to send reminder ${reminder._id}:`, err);
            logs.push(
              `Error sending reminder ${reminder.title}: ${err.message}`,
            );
          }
        }
      }
    }

    // --- Step B: Send Follow-Ups ---
    // Find sent executions pending follow-up
    const pendingFollowUps = await ReminderExecution.find({
      date: dateStr,
      status: "sent",
      followUpStatus: "pending",
    }).populate("reminderId");

    for (const execution of pendingFollowUps) {
      const reminder = execution.reminderId;
      if (!reminder) continue; // Should not happen if data integrity kept

      if (reminder.followUpTime && reminder.followUpMessage) {
        if (isTimeAfterOrEqual(nowTime, reminder.followUpTime)) {
          // Double check status hasn't changed (e.g. race condition with webhook?)
          // Mongoose doc is snapshot, but since we modify strictly, it should be fine.
          // Re-fetch to be safe or trust flow?
          // "MUST CHECK: Reply not received".
          // Database query secured that status is 'sent', which implies not 'replied'.

          try {
            await sendWhatsAppMessage(reminder.phone, reminder.followUpMessage);

            execution.followUpStatus = "sent";
            execution.followUpSentAt = new Date();
            await execution.save();

            // Log
            await MessageLog.create({
              phone: reminder.phone,
              direction: "outbound",
              type: "followup",
              content: reminder.followUpMessage,
              timestamp: new Date(),
            });

            logs.push(
              `Sent follow-up for ${reminder.title} to ${reminder.phone}`,
            );
          } catch (err: any) {
            console.error(`Failed to send follow-up ${execution._id}:`, err);
            logs.push(`Error sending follow-up: ${err.message}`);
          }
        }
      } else {
        // No follow up configured, mark as skipped so we don't query again
        execution.followUpStatus = "skipped";
        await execution.save();
      }
    }

    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    console.error("Cron error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
