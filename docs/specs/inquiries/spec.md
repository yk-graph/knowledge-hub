# Inquiries

## Background

What visitors send with the [contact form](../public-pages/spec.md#contact-form) is only emailed to `CONTACT_EMAIL`. When that email fails or gets lost, nobody knows that someone wrote, and the sender gets no sign that it arrived. The owner asked for two things: the content goes into a table that they can check, and the sender gets an automatic reply. The screens are in Figma, [06_AdminScreens](https://www.figma.com/design/zcZ9w6dReCY359pMxqUQ2r/Design_KnowledgeShare?node-id=347-1278), 4-1 to 4-4. Items marked "(proposal)" were not confirmed yet.

## Goals

- No message is lost, even when no email can be sent.
- A super admin sees all messages in one place, and which ones still need an answer.
- The sender knows that the message arrived and that a person will answer.

## Non-goals

- Writing the answer in the app. The super admin answers from their own mailbox (proposal).
- Searching and filtering inquiries, and deleting them on the screen.
- Showing owners or store managers anything about inquiries.

## Requirements

### Storing

1. A message that passes the checks of the contact form is stored in the table `inquiries`: name, email, topic, message, when it was sent, and when it was answered (proposal for the columns).
2. It is stored before any email is sent. Once it is stored, the visitor sees the thanks page, whatever happens to the emails.
3. Inquiries are kept until someone asks to delete theirs, or the owner deletes them (proposal). There is no automatic deletion.

### Emails

4. The notification to `CONTACT_EMAIL` stays as it is.
5. The sender gets one automatic reply in English, with a fixed text (proposal):

   > Subject: We received your message
   >
   > Thank you for contacting KnowledgeHub.
   >
   > We received your message and will get back to you by email. Please give us a little time.
   >
   > If you did not write to us, you can ignore this email.

6. The automatic reply contains nothing that the visitor typed, not even the name, so that nobody can use the form to send their own text to others.
7. An answer to the automatic reply goes to `CONTACT_EMAIL`.
8. An address gets at most one automatic reply in 24 hours, so that nobody can fill the mailbox of someone else (proposal). Further messages are still stored and notified.
9. A failed email is logged on the server without the address or the message.
10. All visitors together can send 20 messages a day instead of 30, because each one now uses up to 2 of the 100 emails a day of [Resend](../../adr/0008-resend.md) (proposal).

### Admin pages

11. The menu of the super admin has "Inquiries" after "Companies".
12. `/admin/inquiries` lists all inquiries, newest first, with name, topic, start of the message, date, and status. Below 1024 px a row shows the name, topic, and status. Without inquiries it says "No inquiries yet".
13. The status is New or Answered. A new inquiry starts as New.
14. `/admin/inquiries/<id>` shows the name, email, date and time, topic, and the whole message with its line breaks.
15. "Reply by email" opens the mail app with the address and a subject filled in. It does not change the status, because the app cannot know whether the email was sent.
16. "Mark as answered" and "Mark as new" change the status.
17. Dates are shown in Vancouver time, like the other pages for super admins.
18. Only super admins can open the pages or change the status. Everyone else gets the same answers as on the other [admin pages](../super-admin/spec.md#access).

## Acceptance criteria

- [ ] A valid message is stored with everything the visitor typed, and an invalid or refused one is not (test).
- [ ] When both emails fail, the message is stored and the visitor sees the thanks page (test).
- [ ] When storing fails, no email is sent and the form keeps what was typed (test).
- [ ] The automatic reply contains nothing that the visitor typed (test).
- [ ] The second message from an address within 24 hours is stored and notified, without an automatic reply (test).
- [ ] A signed-out visitor, an owner, and a store manager get no inquiry from any page or action (test).
- [ ] Marking as answered and as new changes the status in the list (test).
- [ ] Text with HTML in it is shown as text on the admin pages (browser check).
- [ ] The screens match Figma at 1024 px and at 390 px, without scrolling sideways (browser check).

## Edge cases

- The database is down: the form keeps what was typed and points to the email address, as it does today when the email fails.
- The email address does not exist: Resend accepts the automatic reply and it bounces. The inquiry stays New.
- An inquiry number that does not exist, or is not a number: "not found".
- Two super admins mark the same inquiry at the same moment: the last one wins.

## Open questions

- Until a domain is verified in Resend, automatic replies reach only the address of the Resend account. Which domain is used is not decided.
- How long inquiries are kept has to match the privacy policy.
