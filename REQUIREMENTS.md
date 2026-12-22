# FlyTogether — product requirements and decision record

## Purpose
FlyTogether is an independent group-flight intermediary. Travelers heading in the same direction with compatible plans are grouped to request discounted bulk airline quotes. FlyTogether coordinates negotiation and booking and earns a configurable commission. This deliverable is a working demo, not a live ticket seller; never imply a fare or discount is guaranteed.

## Confirmed decisions (38-step planning conversation)
1. Name: FlyTogether. Tagline: Fly together. Save together.
2. Registration open to everyone; individual, student and corporate categories; support families/groups.
3. Automatic matching and manual discovery/joining both supported.
4. Configurable group-size milestones and separate maximum capacity.
5. Admin-configurable fixed or percentage commission; show fare and service fee clearly.
6. Deposit then remaining balance; no payment until an airline quote has been accepted (see 18).
7. If target is not reached, give passengers a choice: extend, accept an alternative fare if available, or request any applicable refund.
8. Support domestic/international airlines, initially including IndiGo, Air India, Air India Express, Akasa and SpiceJet; admin extensible. Treat Vistara as legacy, not a separate active airline.
9. **Dynamic routes:** users choose their own origin and destination. Do not limit bookings to fixed route pairs. Initially focus on Indian cities, then expand internationally. Match direction, date window and compatible preferences; create a group when no match exists; explicit choice to join/create remains available.
10. Registration/travel data: name, email, mobile, origin, destination, travel date, passenger count and ages, category, airline/time preference. Collect identity/passport information only when needed after quote acceptance (see 34); use fictional values in demo.
11. Email and mobile OTP; simulated verification in demo.
12. Show all matching public groups, counts, milestones and join/create actions.
13. Public and private groups; private groups accessible through an invitation link/code; no public passenger details.
14. Automatic joining when capacity remains; authenticated invitation access for private groups.
15. Keep accepting passengers after reaching the target until admin closes the group or maximum capacity is reached.
16. Exact or flexible dates (e.g. ±1–3 days), preferred time periods or any time; match compatible date windows; each passenger accepts exact final itinerary before booking.
17. Email, SMS, WhatsApp and in-app notifications; simulate external channels.
18. Free joining; deposit only after passenger accepts a negotiated offer, then balance due before ticket confirmation.
19. Manual and automated airline enquiry generation; admin records quotes. Do not send real enquiries in demo.
20. Group members compare and vote on airline options (fare, baggage, time, terms).
21. Super Admin reviews votes and makes final decision; individual passengers confirm final offer before payment.
22. Super Admin plus staff accounts; access control and audit history.
23. Predefined roles (manager, support, finance, airline coordinator) plus customizable permissions.
24. Premium airline aesthetic: navy, white, blue and subtle gold; responsive, original UI.
25. English first, architecture ready for additional Indian languages.
26. Website first; dedicated mobile apps later.
27. Guest browsing allowed; sign-in required to join/create.
28. Manual and API booking modes; use simulated ticketing in demo; production API access requires partner authorization.
29. Admin determines refund amounts and reasons within relevant terms and legal constraints; audit status.
30. Complete financial dashboard restricted to Super Admin; revenue, receipts, payouts, commission, refunds, reports.
31. INR initial currency, extensible for international currencies.
32. Live chat, WhatsApp, email and contact form; support ticket workflow, demo external integrations.
33. No referral or rewards system initially.
34. Identity verification only after accepting an airline offer, before actual ticket booking. Never request real ID, passport or payment details in the prototype.
35. Passenger dashboard: My Groups, My Bookings, My Payments, Airline Voting, Notifications, My Profile.
36. Customizable Super Admin modules: Overview, Passengers, Group Management, Airline Management, Negotiations, Voting Results, Bookings, Payments & Refunds, Revenue & Analytics, Customer Support, Staff & Permissions, Platform Settings.
37. Working prototype to demonstrate the business concept. Use fictional data, simulated operations and clear labels. No real payments, bookings, OTP sending or airline affiliation.
38. Technical/design choices delegated to developer. Prior prototype React/Vite/custom CSS; future Node/Express and PostgreSQL proposed if appropriate, not required for a demo. Prioritize usability, testability and ease of opening.

## End-to-end demo acceptance criteria
- Guest searches any origin/destination/date; show compatible groups and empty state, with creation/matching workflow.
- Use both fake OTP verification fields; enforce login before joining or creating. Demonstrate multiple fake passengers and counts, no duplicate joins, capacity enforcement; preserve private group visibility.
- User can set travel party size, flexible dates/time preferences and category. Automatic match, manual alternative, and group creation all work.
- Admin can configure targets, capacity and commission; generate sample enquiries, enter and publish quotes.
- Group members vote once per offer round; admin can see results and select final offer. Passenger can accept or decline, see breakdown, mark sample verification, then simulate deposit and balance.
- Admin can confirm simulated booking, issue clearly fictitious ticket confirmation, process cancellation/refund requests with an amount and reason; passenger sees the current status.
- All dashboard pages have meaningful navigation and demo data/actions; support and notifications have appropriate status feedback. Admin roles visibly enforce permissions in demo; real authorization requires backend.
- Demo data persists across refreshes, has reset controls, and never collects actual sensitive/payment data.
- Responsive desktop/mobile layouts; no broken links, accessible labels, keyboard interaction, useful validation and status messages.
- Write tests for matching, capacity, votes, booking/payment transitions, role boundaries and refunds; run a build and browser smoke test if possible. Document how to run and deploy.
