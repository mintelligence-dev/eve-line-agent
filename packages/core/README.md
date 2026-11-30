# @eve-line-sales-extension/core

[![npm](https://img.shields.io/npm/v/@eve-line-sales-extension/core)](https://www.npmjs.com/package/@eve-line-sales-extension/core)

The demo-booking rules on their own, with no LINE or eve dependency. [`@eve-line-sales-extension/eve`](https://www.npmjs.com/package/@eve-line-sales-extension/eve) uses them.

- **Dates:** booking runs on Bangkok time.
  - `bangkokNow`, `today` and `addDays`
  - `isBookableDay` (from tomorrow to 90 days ahead)
  - `thaiDate`, which writes "ศุกร์ 20 พ.ย. 69 10:00 น."
- **Demo requests:**
  - `demoDetailsSchema` (zod);
  - `normalizeDemoDetails`, which trims the details and requires a phone number or an email. It also checks the email and that the preferred day can still be booked.
- **Salesforce:**
  - `salesforceConfig`, `createLead`, `updateDemoFields`, `leadUrl` and `SalesforceError`.
  - The client signs in with the client credentials flow of an External Client App and signs in again once when the token expires.
  - A repeated `Demo_Reference__c` counts as already saved, so a retried request never creates a second Lead.

```bash
npm install @eve-line-sales-extension/core
```

```ts
import { createLead, salesforceConfig } from "@eve-line-sales-extension/core";

const org = salesforceConfig({
  loginUrl: process.env.SALESFORCE_LOGIN_URL,
  clientId: process.env.SALESFORCE_CLIENT_ID,
  clientSecret: process.env.SALESFORCE_CLIENT_SECRET,
});
if (org) {
  await createLead(org, { Company: "Acme", LastName: "Jaidee", Demo_Reference__c: "DEMO-ABC123" });
}
```

Source and tests are in the [repository](https://github.com/mintelligence-dev/eve-line-sales-extension).

## License

[MIT](LICENSE) © 2026 M Intelligence
