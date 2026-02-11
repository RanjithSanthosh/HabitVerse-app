import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_WHATSAPP_FROM;

const client = accountSid && authToken ? twilio(accountSid, authToken) : null;

export async function sendWhatsAppMessage(to: string, body: string) {
  if (!client || !fromNumber) {
    console.error("Twilio credentials missing or invalid.");
    throw new Error("Twilio credentials missing");
  }

  // Ensure 'to' has 'whatsapp:' prefix
  const toParam = to.startsWith("whatsapp:") ? to : `whatsapp:${to}`;
  const fromParam = fromNumber.startsWith("whatsapp:")
    ? fromNumber
    : `whatsapp:${fromNumber}`;

  try {
    const message = await client.messages.create({
      from: fromParam,
      to: toParam,
      body: body,
    });
    return message;
  } catch (error) {
    console.error("Error sending WhatsApp message:", error);
    throw error;
  }
}
