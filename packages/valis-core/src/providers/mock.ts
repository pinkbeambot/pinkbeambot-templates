import { ICalendarProvider, IEmailProvider } from '../interfaces';

export class MockCalendarProvider implements ICalendarProvider {
  async listEvents(start: Date, end: Date): Promise<any[]> {
    console.log(`[MockCalendar] Listing events from ${start} to ${end}`);
    return [{ id: 'mock-1', summary: 'Mock Event', start: { dateTime: start.toISOString() } }];
  }

  async createEvent(details: any): Promise<any> {
    console.log('[MockCalendar] Creating event:', details);
    return { id: 'mock-new', ...details };
  }
}

export class MockEmailProvider implements IEmailProvider {
  async sendEmail(to: string, subject: string, body: string): Promise<{ success: boolean; messageId: string }> {
    console.log(`[MockEmail] Sending email to ${to}: ${subject}`);
    return { success: true, messageId: 'mock-msg-id' };
  }
}
