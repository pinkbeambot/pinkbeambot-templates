export interface ICalendarProvider {
  listEvents(start: Date, end: Date): Promise<any[]>;
  createEvent(details: any): Promise<any>;
}

export interface IEmailProvider {
  sendEmail(to: string, subject: string, body: string): Promise<{ success: boolean; messageId?: string }>;
}
