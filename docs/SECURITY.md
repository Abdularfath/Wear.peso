# Security Audit & Rules

- High priority on Firestore Security Rules to prevent unauthorized data access.
- Payment amounts will NEVER be trusted from the client. Cloud functions will recalculate totals using backend product pricing.
- No secrets (API keys for payments) will be exposed in the React frontend, except for publishable keys.
- Environment variables will be strictly separated (dev vs prod).
