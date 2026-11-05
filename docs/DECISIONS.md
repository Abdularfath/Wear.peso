# Business & Engineering Decisions

## Pending Business Decisions
- Payment Provider integration (Stripe, PayTabs, Network International, etc.)
- Shipping regions and exact cold-chain rules.
- Tax/VAT treatment for UAE (5% default assumption, needs confirmation).
- Discount and coupon rule logic.

## Engineering Decisions
- Single React application structure chosen over separate User/Admin repos to maximize code reuse and simplify deployment.
- Tailwind CSS will be configured with the exact design tokens extracted from the Stitch HTML files.
