import nodemailer from "nodemailer";

export function createMailer(config) {
  const transport = config.smtp
    ? nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
      })
    : null;

  return {
    async sendPasswordReset(to, link) {
      if (!transport) {
        // Without SMTP, print the link while developing. Never print tokens in production logs.
        if (config.isProd) console.warn("[mail] SMTP is not configured, so no reset email was sent.");
        else console.log(`[mail] Password reset link for ${to}: ${link}`);
        return;
      }
      await transport.sendMail({
        from: config.smtp.from,
        to,
        subject: "Reset your AlgoVisualizer password",
        text:
          `Open this link within 30 minutes to choose a new password:\n\n${link}\n\n` +
          "If you did not ask for this, you can ignore this email.",
        html:
          `<p>Open this link within 30 minutes to choose a new password:</p>` +
          `<p><a href="${link}">Choose a new password</a></p>` +
          `<p>If you did not ask for this, you can ignore this email.</p>`,
      });
    },
  };
}
