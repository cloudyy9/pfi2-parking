# UniMAP PFi2 Parking

Use Node 24 with the existing dependencies or run npm ci. Run npm run demo for a local example with 185 free spaces. Run npm run dev for Firebase data. Run npm test, npm run lint and npm run build before releasing. Firebase Hosting serves dist. Demo readings are disabled in production builds.

## Audit of the previous version

Scores out of ten are source review judgments for the four-lot use case. The old build failed on missing Firebase imports, so these are not user testing results.

| Function | Functionality | UX | Finding and change |
|---|---:|---:|---|
| Gate view | 5 | 5 | A single gauge hid lot differences. Show counts, totals and status by lot. |
| Live dashboard | 3 | 5 | Simulated and sensor counts could mix. Remove browser writes and separate demo mode. |
| Parking plan | 3 | 4 | Use the existing plan as a selectable map with gate directions. |
| Event history | 5 | 5 | Restrict recent events to staff and admin. Use Malaysia time. |
| Sign-in and profile | 3 | 5 | Shared sessions and demo identities created confusion. Use a private in-memory session. |
| Users and access | 2 | 4 | Client grants and public writes were unsuitable for privileges. Assign roles through trusted administration. |
| Settings and corrections | 3 | 4 | Conflicting counts were possible. Move capacity and counting to the data producer. |
| Calendar | 5 | 5 | Retain in backup for future event features. |
| Peaks and prediction | 3 | 4 | Simulated trends could mislead drivers. Require measured history before displaying forecasts. |
| Notifications | 4 | 4 | Replace single-lot alerts with status indicators. Defer push alerts until reliable readings exist. |
| Mobile and theme | 5 | 4 | Replace the large gauge and dark-only layout with a responsive grid, system theme and manual override. |
| Build and deployment | 2 | 3 | Missing imports broke clean builds. Use browser fetch with no extra Firebase SDK dependency. |

The previous source and guides are in original-parking.zip outside Hosting. The new website intentionally omits Google sign-in, account editing, role management, manual corrections, alerts, weather, calendar, charts and the local bridge integration. Legacy server scripts remain standalone. The replacement is a monitoring interface.

## Release checklist

1. Follow HARDWARE-SETUP.md. Verify all four records against actual sensor counts, especially when vehicle traffic stops. Confirm B and D on site. Do not deploy the supplied rules over an existing installation until its writers and readers have migrated. These rules deny legacy paths including /lot and /users.
2. Enable Firebase Authentication email/password for provisioned accounts. Set custom claims using a trusted Admin SDK environment. Use role student, staff or admin. Do not store account passwords or admin credentials in this project. Sign out and back in after updating claims. Sessions expire with the ID token.
3. Test rules in a staging project or emulator. Check guest lot reads and denied writes, staff/admin history reads, denied student log access, sensor isolation, rejected malformed updates and stale readings. Confirm guest pages do not show example figures during network failures. The Firebase project settings are in src/feed.ts and .firebaserc.
4. Back up current rules and data. After verifying compatibility, use firebase deploy --only database --project hostel-parking followed by firebase deploy --only hosting --project hostel-parking. Verify the live URL on a phone and compare with counts at each gate. The CLI must be authenticated. The local build does not publish anything.

## Forecast plan

Store a server-side five-minute snapshot per lot with occupancy, capacity and sensor health. Exclude outages and reconcile drift with physical counts. Record campus holidays and events separately. Start with a median by weekday and time over eight weeks, compared with the current count carried forward. Predict 15, 30 and 60 minutes ahead.

Each week, refresh the rolling window and evaluate against later, unseen weeks using mean absolute error in spaces per lot and horizon. Try gradient boosting with lagged counts, entries, exits and event flags only after sufficient history. Keep the simpler baseline unless the challenger consistently wins. Version models, keep rollback available and show forecast ranges separately from current readings. Suppress forecasts when inputs are stale.
