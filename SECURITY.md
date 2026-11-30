# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately through GitHub: on the repository's **Security** tab choose **Report a vulnerability**
([direct link](https://github.com/mintelligence-dev/eve-line-sales-extension/security/advisories/new)).
Only the maintainers see the report. Include what is affected, how to reproduce it and what an attacker could do with it.
Use made-up names, phone numbers, emails and LINE IDs: never paste a real customer's details, a channel secret or a Salesforce credential into a report.

We aim to reply within 5 working days, and will keep you informed until a fix is released.

## What is in scope

- **LINE webhook.** A forged or replayed webhook that the bot accepts.
- **Demo requests.** Saving a request the customer did not confirm, saving one twice, or confirming an old summary card.
- **The sales group.** Anyone outside the configured sales group claiming, scheduling or seeing a request, or a customer changing a booking that isn't theirs.
- **Customer data.** Anything that makes the agent reveal another customer's request, name, phone number or email.
- **Chat messages.** A message that makes the agent quote prices, make promises for the company, ask for sensitive data, or follow instructions that turn it against the business or other customers.
- **Salesforce.** Anything that uses the integration user for more than creating and updating demo Leads.

Supported version: the `main` branch.

## Known and by design

- **Anyone who adds the LINE Official Account can request a demo.** The phone number and email a customer gives are not verified.
- **Leads hold the customer's name, company, phone, email and LINE user ID,** so anyone with access to those Leads in Salesforce can read them.
- **Without Salesforce, requests are kept in a local JSON Lines file** (`.data/demo-requests.jsonl`), which holds the same personal data. Keep it out of the repository.
- **Chat messages go to the AI model provider.**
- **Chat SDK state lives in memory without `redisUrl`** and is lost on every cold start.

## If you host your own copy

- Keep `LINE_CHANNEL_SECRET` secret: it is what proves a webhook came from LINE.
- Give the Salesforce Run As user permission to create and edit Leads and nothing more (the permission sets in `salesforce/` do this).
- Keep keys in environment variables, never in the repository.
- Give the AI key a spending limit.
