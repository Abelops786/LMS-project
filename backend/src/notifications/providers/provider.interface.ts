export interface NotificationOptions {
    userId: string;
    email?: string;
    phone?: string;
    title: string;
    message: string;
    metadata?: any;
}

export interface INotificationProvider {
    send(options: NotificationOptions): Promise<void>;
}
