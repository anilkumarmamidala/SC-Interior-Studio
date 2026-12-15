# Contact enquiry email setup

The contact form sends submissions through the Vercel function in `api/contact.js`. The function sends each enquiry to `hello@scdesignstudio.co.in` using Resend. Email credentials stay on the server and are never included in browser code.

## Required settings

Create these server-only environment variables in the Vercel project:

- `RESEND_API_KEY` — a Resend API key with permission to send email.
- `RESEND_FROM_EMAIL` — a sender address on a domain verified in Resend, for example `SC Design Studio <hello@scdesignstudio.co.in>`.

Resend requires domain verification before sending as an address on your domain. Add the DNS records Resend provides, then wait for the domain to show as verified.

## Vercel

In the Vercel project, open **Settings → Environment Variables**. Add both variables for **Production** (and Preview if you want preview deployments to send enquiries), then redeploy after adding them.

## Local development

Create a local `.env.local` file with the same two variables, then run the project using `vercel dev` so the `/api/contact` function is available. Do not commit `.env.local` or paste the API key into frontend files.

When a visitor submits the contact form, the page displays a success message only after the email service accepts the message. Replies to the enquiry email go to the visitor’s submitted email address.
