<img src="docs/images/banner.svg" width="100%" alt="FlyTogether — Fly together. Save together.">

# FlyTogether

**A group fare for people who start out travelling alone.**

[Download Version 2](https://github.com/shasank8/FlyTogether/archive/refs/heads/main.zip) · [See the animated website](#version-2--animated-flight-website-latest) · [View Version 1](#version-1--original-group-search)

## The problem we’re solving

Ten people want to fly from Bengaluru to New Delhi on the same day. If each books a single ticket, the airline sees ten separate purchases. If they request ten seats together, they may qualify for a group fare.

Many airlines offer group booking programmes. **Booking seats in bulk can unlock a discount**, but the price depends on the airline, route, date and availability. A group quote can also cost more than booking separately. Travellers need a way to find one another and compare the full cost before committing.

FlyTogether brings solo travellers, students and small families together around a shared route. Joining a group is free. Each passenger decides whether the final price and terms work for them.

## How FlyTogether solves it

1. **Find people on the same route.** Travellers enter their cities, dates and preferences. They can match automatically, browse open groups or start a private group by invitation. Joining is free.
2. **Request a group fare.** Once the group reaches its target, a FlyTogether coordinator can request airline quotes on behalf of the group. Reaching the target does not guarantee a discount.
3. **Compare offers and vote.** Members compare fares, departure times, baggage and terms. The Super Admin reviews the votes and selects the final offer.
4. **Decide individually.** Each traveller can review the exact itinerary, fare and FlyTogether service fee before accepting or declining. Only those who accept proceed to verification, deposit and balance payment.

**Prototype status**
The demo simulates airline quotes, verification, payments and tickets. The fares and savings shown are examples. No real bookings or charges are made.

## The evolution of FlyTogether

### Version 2 — Animated flight website (latest)

[Download the latest project ZIP](https://github.com/shasank8/FlyTogether/archive/refs/heads/main.zip), extract it and open **FlyTogether-Mobile.html** in a browser. The 3D scenes and textures are bundled with the demo.

**Take off from the runway.** Tap the aircraft to start the animated introduction, or choose Quick search to go straight to flights.

![Version 2 opening scene with a FlyTogether aircraft on the runway at sunset](docs/images/intro.png)

**Explore the flight map.** Rotate the globe, pick airports and check the group’s progress. In this example, nine passengers have joined the Bengaluru–New Delhi group. One more would bring it to the target for a quote.

![Version 2 interactive globe and Bengaluru to New Delhi group with nine of ten passengers](docs/images/earth.png)

The travel menu includes saved groups, trips, sample hotel and car budgets, and a group status lookup. The tracker shows demo group progress. It does not receive live aircraft positions. [Explore the flight deck and its controls](FLIGHT-DECK.md).

### Version 1 — Original group search

[Try the original hosted demo](https://flytogether-mobile-ft1048.indigoray8192.chatgpt.site). This first version introduced route matching, group cards and fare comparisons. The original screenshots below show how a traveller went from a search to a group.

#### Search for a trip

Choose a route, departure date and preferred time or airline.

![FlyTogether homepage with Mumbai and New Delhi selected](docs/images/search.png)

#### Compare open groups

Check estimated fares, remaining seats and whether each group has reached its negotiation target.

![Group cards showing sample fares and savings for Bengaluru to Delhi, Mumbai to Goa and Hyderabad to Mumbai](docs/images/groups.png)

## My role

I came up with FlyTogether and defined how strangers travelling the same route could request a group fare together. I chose to keep joining free, let people vote on offers and give each passenger the final say before any payment. I also reviewed the demo and requested improvements to the search controls, group cards and mobile layout. I used AI coding tools to implement and test the prototype.

## Technical choices

| Decision | Rationale and trade-offs |
| --- | --- |
| HTML, CSS and JavaScript | The interface can run as a standalone file or connect to the local server. Both versions use the same interface and booking rules. |
| Three.js and WebGL | The aircraft and globe render in the browser. Quick search remains available with reduced motion or without 3D support. |
| Node.js 24 and SQLite | The local demo can save trips across restarts without a separate database service. Storing the demo state as one JSON record keeps setup simple but limits concurrent use. |
| Rule-based matching | A group must have the right direction, compatible travel preferences and enough seats for the whole party. If no public group fits, automatic matching creates one. |
| Browser storage for the public demo | Visitors can try both passenger and staff roles without changing another visitor’s trips. Data stays in that browser and does not sync between devices. |

## Test coverage

Run `npm test` with Node.js 24 and npm. The four suites use built-in Node.js modules.

| Suite | What it checks |
| --- | --- |
| [Booking API](test.mjs) | Exercises joining, voting, accepting an offer, paying in two stages, ticketing, cancellation and a partial refund. Checks that duplicate joins, early deposits, passenger overrides and excessive refunds are rejected. |
| [Standalone demo](test-mobile.mjs) | Checks passenger sign-in, group joining, restoring saved trips after reload and the staff quotation screen. |
| [Search and navigation](test-ux.mjs) | Checks airport suggestions, sorting, empty results, group details, fare examples and returning to a group after sign-in. Also covers menu language, budgets, wishlists and group tracking. |
| [Flight deck](test-flight.mjs) | Checks the aircraft motion, takeoff completion, globe routes and scene cleanup using a simulated renderer. |

The interface tests simulate browser behaviour in memory. They do not measure visual alignment, physical phone interactions or live provider integrations.

## Run the demo locally

1. On GitHub, choose **Code > Download ZIP**. Extract it and open the extracted folder.
2. For the standalone demo, open **FlyTogether-Mobile.html**. Your demo data stays in that browser.
3. For the SQLite version, double-click **Start.cmd** on Windows and keep its window open. The default address is `http://127.0.0.1:4319/`. Alternatively, run `node server.mjs` with Node.js 24 from the extracted project folder and open `http://127.0.0.1:4317/`.

**Connection refused?** The address points to your own device. GitHub cannot start the server. Repeat step 3 and reload the page.

With Node 24 and npm, use npm start to serve the app, npm run build to regenerate the standalone demo and npm test to run the four test suites. No npm install is required.

## Five-minute walkthrough

1. Select Sign in. Choose Fill demo passenger, then Verify & continue. Alternatively use tara, fictional name Tara Sen, email code 123456 and mobile code 654321. Open View group on Bengaluru to New Delhi, then Join free with Tara 24. Nine sample seats plus Tara reach ten. Check My groups.
2. Sign out. Choose Demo desk in the top banner, then Owner. Under Groups look for the automatic enquiry. Under Negotiations add two quotes for FT-1048. Return to Groups to close joining and publish the vote.
3. Sign out and sign in as tara again. Vote under Voting. Switch to Owner, open Results and choose the final offer.
4. Return as tara. In My groups accept the displayed date, time and price, verify the fictional identity and simulate both payments. As Owner issue a sample ticket under Bookings. As tara open Bookings to print or request cancellation. Owner resolves it in Refunds.
5. Try another city pair. Choose Start a group and select matching and visibility. Searching first prefills your route. Copy the invitation code to a second fictional passenger. Support requests can be answered from the Support desk. Refresh to see changes from another window. Use separate browser profiles for concurrent roles.

## Runtime and verification

The server creates demo.sqlite on first change. Keep it private. To start over stop Node and rename that file to an unused backup name. Sessions expire on server restart. Run node test.mjs for a separate in-memory test on port 4318. The API lifecycle and screen string generation passed locally. Start.cmd --no-browser passed both startup and reuse checks. The runway and globe screenshots were captured in headless Chrome. Physical phone testing remains unverified.

This local role simulator allows anyone on this computer to choose Owner. Use fictional data only. Never expose this server publicly. See REQUIREMENTS.md for the product decisions. The original handover and older prototype are kept separately.


## Hosted demo (Version 1)

Anyone with the demo link can explore sample trips. Choose **Sign in** and **Fill demo passenger** to try a booking. Use fictional details only. The demo desk simulates staff roles within your own browser. The online version uses browser storage instead of SQLite. Clearing site data resets it. Separate browsers and devices do not sync. If storage is blocked, the demo lasts only until reload.

Run node build-mobile.mjs then node test-mobile.mjs to generate and check FlyTogether-Mobile.html. Copy only the HTML as dist/index.html for a Sites update. The tests cover demo logic and screen generation. Visual and physical phone testing remain unverified.


## Explore and navigation update

Use city names or common airport codes in Explore. The suggestions are examples. Custom cities still work. The date displayed follows the selected calendar day. Quick filters include groups reaching the target and departures in the next 14 days. Results exclude full, closed, private and departed groups. A fare remains pending until a quote is available. Target counts indicate when to request a quote. Capacity is the joining limit.

Open View group to inspect a trip. Guest sign-in from a group returns to it. The airplane logo resets passenger search. Browser routes use hashes so the static version and the laptop version can share links without server rewrites. Examples include #/sign-in, #/demo-desk and #/groups/FT-1048. A link to a group only works where that sample group exists. The standalone demo remembers the active role in the same browser tab. Sign out after using the Owner role.

After modifying web.html or server.mjs run node build-mobile.mjs, node test.mjs, node test-mobile.mjs and node test-ux.mjs. The last test simulates navigation, rendering, sign-in and search in memory. Visual layout and real devices still need manual review. The online version and the local server continue to store data separately.

## Fare examples and airport search

Open Start.cmd for the local app, or use FlyTogether-Mobile.html for a separate browser-only demo. The six sample routes display fictional per-person fare and savings estimates. Custom groups show Fare pending quote. Estimates are for illustration only and never determine payments. Negotiated offers drive deposit and balance calculations. There is no live airfare feed.

Select From or To to see eight suggestions. Enter a code or city, then tap an option or use the arrow keys and Enter. Escape dismisses the menu. Custom cities still work. Search and group creation share the same time windows. A selected airline is marked on its group card.
