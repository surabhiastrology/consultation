export type NotificationEmail = {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  html: string;
  text: string;
};

export async function emailAccepted(
  send: (message: NotificationEmail) => Promise<{ data: { id: string } | null; error: unknown }>,
  message: NotificationEmail,
): Promise<boolean> {
  try {
    const result = await send(message);
    return Boolean(result.data?.id) && !result.error;
  } catch {
    return false;
  }
}

export async function deliverInquiryEmails(
  send: (message: NotificationEmail) => Promise<{ data: { id: string } | null; error: unknown }>,
  teamMessage: NotificationEmail,
  customerMessage: NotificationEmail,
  scheduleAfterResponse: (work: () => Promise<void>) => void,
): Promise<{ leadAccepted: boolean }> {
  const leadAccepted = await emailAccepted(send, teamMessage);
  if (!leadAccepted) return { leadAccepted: false };

  scheduleAfterResponse(async () => {
    const confirmationAccepted = await emailAccepted(send, customerMessage);
    if (!confirmationAccepted) {
      console.warn("Inquiry was accepted, but the confirmation email was not accepted by Resend.");
    }
  });

  return { leadAccepted: true };
}
