const OWNER_EMAIL = 'jeevasridhar80@gmail.com';

function doPost(e) {
  try {
    const lead = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(lead.name || 'Visitor').trim();
    const contact = String(lead.contact || '').trim();
    const projectType = String(lead.projectType || 'General Inquiry').trim();
    const timeline = String(lead.timeline || 'Flexible').trim();
    const details = String(lead.details || '').trim();
    const createdAt = String(lead.createdAt || new Date().toISOString());
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Contact', 'Project Type', 'Timeline', 'Details']);
    }
    sheet.appendRow([createdAt, name, contact, projectType, timeline, details]);
    MailApp.sendEmail({
      to: OWNER_EMAIL,
      subject: `Portfolio Lead: ${projectType} — ${name}`,
      body: `Name: ${name}\nContact: ${contact}\nType: ${projectType}\nTimeline: ${timeline}\nTime: ${createdAt}\n\n${details}`,
    });
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      MailApp.sendEmail({
        to: contact,
        subject: `Thanks for reaching out, ${name} — Jeevanandham S`,
        body: `Hi ${name},\n\nThanks for sending your ${projectType} brief! I've received your details and will reply soon.\n\nFor quick chats, reach me on WhatsApp (+91 9025864446) or ${OWNER_EMAIL}.\n\nBest,\nJeevanandham S (Jeeva)`,
      });
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}
