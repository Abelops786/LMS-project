import { INotificationProvider, NotificationOptions } from './provider.interface';

export class TwilioProvider implements INotificationProvider {
    private accountSid: string;
    private authToken: string;
    private fromNumber: string;

    constructor(accountSid: string, authToken: string, fromNumber: string) {
        this.accountSid = accountSid;
        this.authToken = authToken;
        this.fromNumber = fromNumber;
    }

    async send(options: NotificationOptions): Promise<void> {
        if (!options.phone) return;

        console.log(`[TWILIO MOCK] Dispatching SMS to ${options.phone}: ${options.title}`);
        
        // In a real implementation with twilio package:
        // const client = require('twilio')(this.accountSid, this.authToken);
        // await client.messages.create({ body: `${options.title}: ${options.message}`, from: this.fromNumber, to: options.phone });
        
        // For MVP mock logs:
        console.log(`[TWILIO LOG] SMS Content: "${options.message}"`);
    }
}
