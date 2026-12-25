# FlyTogether · Flight deck

Local preview only. Double-click FlyTogether-Mobile.html for a self-contained browser demo, or use Start.cmd on Windows for the SQLite-backed version. Refresh once after restarting an older server so it serves the new assets. On another operating system run node server.mjs with Node.js 24 and open http://127.0.0.1:4317/. No package installation is required.

## Walkthrough

1. Use the aircraft or the takeoff button. Sound is optional. Skip intro goes to quick search. Reduced-motion visitors and returning visitors start with search. Replay takeoff is available on the guest Explore page.
2. Enter a fictional name or continue as a guest. Rotate the globe by dragging. Use the zoom buttons and airport markers, or enter city names and codes below. Gold shows the selected route. Green indicates an open group at its target. Counts are demo records. Map pins are airport coordinates, never individual locations.
3. Open Trip options for party size, per-seat budget, cabin preference or a return date. Round trips are two independent searches. Departure availability uses group dates before the other filters. Distance uses the great-circle formula. Duration assumes 800 km/h plus 30 minutes. Sample solo fares are reconstructed from illustrative group prices and savings percentages.
4. Open a group, sign in using Fill demo passenger, and join with fictional names. My groups shows the lounge, pending actions and demo stamps. A stamp records a sample ticket, not evidence of travel. Use the original README walkthrough for staff voting and refund steps.
5. Share public group links only with people using the same demo data. Localhost links work on the same device only. Private groups use invitation codes. No personal data is needed. Local storage and the server database are independent.

## QA and release audit

Rebuild with node build-mobile.mjs, then run node test.mjs, node test-mobile.mjs, node test-ux.mjs and node test-flight.mjs. Tests cover mock bookings, rendering logic, onboarding, travel filters, reduced motion, fallback, mesh transforms and scene lifecycle. Three.js tests substitute the graphics renderer and texture loader. They cannot establish GPU rendering, shadows, visual composition or interaction quality.

The following are release priorities, not verified award scores.

- Design (40%): review actual screenshots at 360, 390, 768, 1280 and 1920 pixels. Check camera framing, clouds, runway reflections, typography and contrast. The original procedural jet and stylised airport still need visual art direction on real hardware.
- Usability (30%): perform keyboard, screen-reader and touch testing. Profile the full intro and quick search on an ordinary phone. Measure LCP, CLS, INP and frame rate in a real browser.
- Creativity (20%): the airport is a guided terminal view with selectable destinations, not a free-roaming simulation. Improve environment detail, transitions, aircraft lights and dynamic reflection quality.
- Content (10%): real fares, offer deadlines and verified savings need authorised airline data. No artificial activity, urgency or award claims. Real accounts, notification delivery, persistent cross-device groups, moderation, identity verification and payment services still require backend work. The demo role selector is unsafe for real customers.

## Asset attribution

Three.js r160, MIT, bundled with assets/three-LICENSE.txt.
Earth day, night and cloud maps by Solar System Scope, https://www.solarsystemscope.com/textures/ under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Images are bundled as JPEG files and combined with custom lighting in the scene.
Aircraft, airport and route geometry are generated locally in assets/flight.js.
