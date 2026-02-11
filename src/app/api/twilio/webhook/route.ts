import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import ReminderExecution from "@/models/ReminderExecution";
import MessageLog from "@/models/MessageLog";
import { getCurrentDateStr } from "@/lib/time";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const body = Object.fromEntries(formData);

    // Twilio Webhook Payload
    const from = body.From as string; // whatsapp:+91xxxxx
    const msgBody = body.Body as string;

    if (!from || !msgBody) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    await dbConnect();

    // Log Inbound
    await MessageLog.create({
      phone: from.replace("whatsapp:", ""),
      direction: "inbound",
      type: "reply",
      content: msgBody,
      rawPayload: body,
      timestamp: new Date(),
    });

    const cleanPhone = from.replace("whatsapp:", "");
    const dateStr = getCurrentDateStr();

    // Determine status based on message content
    const lowerBody = msgBody.toLowerCase();
    const newStatus =
      lowerBody.includes("done") || lowerBody.includes("completed")
        ? "completed"
        : "replied";

    // Update ongoing executions to cancel follow-ups
    const result = await ReminderExecution.updateMany(
      {
        phone: cleanPhone,
        date: dateStr,
        followUpStatus: "pending", // Only update if follow-up is pending
      },
      {
        $set: {
          status: newStatus,
          followUpStatus: "cancelled_by_user",
          replyReceivedAt: new Date(),
        },
      },
    );

    console.log(
      `Processed reply from ${cleanPhone}. Updated ${result.modifiedCount} executions.`,
    );

    return new NextResponse("<Response></Response>", {
      headers: { "Content-Type": "text/xml" },
    });
  } catch (error: any) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
