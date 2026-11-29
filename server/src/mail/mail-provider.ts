import nodemailer from "nodemailer";
import { randomUUID } from "node:crypto";
import type { CapturedEmail, LocalInbox, MailProvider, OutgoingEmail } from "../types.js";

export class LocalMailProvider implements MailProvider, LocalInbox {
  private readonly messages: CapturedEmail[] = [];

  async send(email: OutgoingEmail): Promise<void> {
    this.messages.unshift({ ...email, id: randomUUID(), createdAt: new Date().toISOString() });
    this.messages.length = Math.min(this.messages.length, 100);
  }

  all(): CapturedEmail[] {
    return [...this.messages];
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

export class SmtpMailProvider implements MailProvider {
  private readonly transport;

  constructor(config: { host: string; port: number; user?: string; password?: string; secure: boolean; from: string }) {
    this.from = config.from;
    this.transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.user ? { user: config.user, pass: config.password } : undefined,
    });
  }

  private readonly from: string;

  async send(email: OutgoingEmail): Promise<void> {
    await this.transport.sendMail({ from: this.from, to: email.to, subject: email.subject, text: email.text, html: email.html });
  }
}

export function enquiryEmail(input: { to: string; productTitle: string; name: string; email: string; phone: string; message: string }): OutgoingEmail {
  const text = [
    `New product enquiry: ${input.productTitle}`,
    "",
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    ...(input.phone ? [`Phone: ${input.phone}`] : []),
    "",
    input.message || "No additional message provided.",
  ].join("\n");
  const html = `<h1>New product enquiry</h1><p><strong>Product:</strong> ${escapeHtml(input.productTitle)}</p><p><strong>Name:</strong> ${escapeHtml(input.name)}</p><p><strong>Email:</strong> ${escapeHtml(input.email)}</p>${input.phone ? `<p><strong>Phone:</strong> ${escapeHtml(input.phone)}</p>` : ""}<p><strong>Message:</strong><br>${escapeHtml(input.message || "No additional message provided.").replace(/\n/g, "<br>")}</p>`;
  return { to: input.to, subject: `New enquiry: ${input.productTitle}`, text, html };
}
