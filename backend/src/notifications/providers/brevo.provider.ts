import { INotificationProvider, NotificationOptions } from './provider.interface';

export class BrevoProvider implements INotificationProvider {
    private apiKey: string;
    private senderEmail: string;

    constructor(apiKey: string, senderEmail: string = 'notifications@siehs.org') {
        this.apiKey = apiKey;
        this.senderEmail = senderEmail;
    }

    async send(options: NotificationOptions): Promise<void> {
        if (!options.email) return;

        console.log(`[BREVO] Preparing email for ${options.email}: ${options.title}`);

        try {
            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': this.apiKey,
                    'content-type': 'application/json'
                },
                body: JSON.stringify({
                    sender: { name: 'SIEHS Learning', email: this.senderEmail },
                    to: [{ email: options.email }],
                    subject: options.title,
                    htmlContent: `
                        <div style="font-family: sans-serif; padding: 20px; color: #333;">
                            <h2 style="color: #10B981;">${options.title}</h2>
                            <p>${options.message}</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                            <small style="color: #666;">This is an automated message from the SIEHS Learning & Certification Portal.</small>
                        </div>
                    `
                })
            });

            if (!response.ok) {
                const error = await response.json();
                console.error(`[BREVO ERROR] Status ${response.status}:`, error);
            } else {
                console.log(`[BREVO SUCCESS] Email dispatched to ${options.email}`);
            }
        } catch (err) {
            console.error(`[BREVO FATAL ERROR]`, err.message);
        }
    }
}
