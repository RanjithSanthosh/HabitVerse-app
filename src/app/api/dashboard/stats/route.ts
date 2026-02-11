import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Reminder from "@/models/Reminder";
import ReminderExecution from "@/models/ReminderExecution";
import { getCurrentDateStr } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  await dbConnect();
  const dateStr = getCurrentDateStr();

  try {
    const totalReminders = await Reminder.countDocuments({ isActive: true });

    // Today's stats
    const executions = await ReminderExecution.find({ date: dateStr });

    const sentCount = executions.filter((e) => e.status === "sent").length;
    const repliedCount = executions.filter(
      (e) => e.status === "replied" || e.status === "completed",
    ).length;
    const followUpSentCount = executions.filter(
      (e) => e.followUpStatus === "sent",
    ).length;
    const followUpCancelledCount = executions.filter(
      (e) => e.followUpStatus === "cancelled_by_user",
    ).length;

    return NextResponse.json({
      totalReminders,
      sentCount,
      repliedCount,
      followUpSentCount,
      followUpCancelledCount,
    });
  } catch (error) {
    return NextResponse.json({ error: "Stats error" }, { status: 500 });
  }
}
