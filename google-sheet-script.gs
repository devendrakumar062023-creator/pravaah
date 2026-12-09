/**
 * Google Apps Script for Pravaah Care Booking Calendar (Google Sheet + Email)
 *
 * Setup:
 * 1. Create a Google Sheet with headers in Row 1:
 *    Timestamp | Name | Phone | Area | Plan | Booking Date | Time Slot
 * 2. Open Extensions -> Apps Script, paste this code, and save.
 * 3. Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 * 4. Copy the Web App URL and paste it into GOOGLE_SHEET_WEBAPP_URL in script.js.
 */

// Add one or more comma-separated emails to receive booking alerts
const NOTIFICATION_EMAILS = 'kd31967@gmail.com ,kd31967@gmail.com';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    sheet.appendRow([
      new Date(),
      data.name || '',
      data.phone || '',
      data.email || '',
      data.area || '',
      data.serviceType || '',
      data.bookingDate || '',
      data.timeSlot || '',
    ]);

    if (data.email) {
      const userSubject = `Booking Confirmed - Pravaah Care (${data.bookingDate})`;
      const userBody =
        `Hi ${data.name},\n\n` +
        `Thank you for booking with Pravaah Care Services and Solutions!\n\n` +
        `Booking Details:\n` +
        `• Plan: ${data.serviceType}\n` +
        `• Area: ${data.area}\n` +
        `• Date: ${data.bookingDate}\n` +
        `• Time Slot: ${data.timeSlot}\n\n` +
        `Our Pune team will contact you shortly on ${data.phone}.\n` +
        `For urgent help, call/WhatsApp +91 72760 03674.\n`;
      MailApp.sendEmail(data.email, userSubject, userBody);
    }

    const recipients = NOTIFICATION_EMAILS
      .split(',')
      .map((e) => e.trim())
      .filter((e) => e && e !== 'your-email@pravaahcare.com' && e !== 'second-email@gmail.com')
      .join(',');

    if (recipients) {
      const subject = `New Tank Cleaning Booking: ${data.name} (${data.bookingDate})`;
      const body =
        `New Booking Received on Pravaah Care:\n\n` +
        `Name: ${data.name}\n` +
        `Phone: ${data.phone}\n` +
        `Email: ${data.email || 'Not provided'}\n` +
        `Area: ${data.area}\n` +
        `Plan: ${data.serviceType}\n` +
        `Date: ${data.bookingDate}\n` +
        `Time Slot: ${data.timeSlot}\n`;

      MailApp.sendEmail(recipients, subject, body);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
