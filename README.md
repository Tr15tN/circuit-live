# TODO List

Below is a detailed breakdown of tasks for three developers. We have two Backend-focused developers (Developer 1 and Developer 2) and one Frontend-focused developer (Developer 3) who will also assist with some backend tasks. This list is based on the full requirements outlined for the racetrack info system.

---

## Developer 1 (Backend Focus)

**Environment & Startup**  
- [ ] Check that environment variables for keys (`receptionist_key`, `observer_key`, `safety_key`) are set before server start; if not, fail with a clear error message.  
- [ ] Implement `npm start` for production mode (10-minute races) and `npm run dev` for development mode (1-minute races).  
- [ ] Set up a Node.js server with Express and Socket.IO integration.  
- [ ] Implement basic error handling and logging for server operations.

**Data Models & Persistence**  
- [ ] Define data structures for:
  - Race Sessions (status, drivers, assigned cars, laps, timers)
  - Drivers (name, unique within session), Cars (number), Lap times
- [ ] Implement CRUD functions to:
  - Add/Remove/Update upcoming race sessions.
  - Add/Remove/Edit drivers within a session.
  - Assign cars to drivers (from a selectable list, not random).
- [ ] Implement data persistence (e.g., JSON file or SQLite) so data is retained after server restarts.
- [ ] On server startup, load the last known state from the persisted storage.

**Security & Authentication**  
- [ ] Implement a login route or flow that prompts for an access key before enabling Socket.IO real-time connections on employee interfaces.
- [ ] If the wrong key is entered, delay response by ~500ms and return an error.
- [x] Ensure employee-only routes (`/front-desk`, `/race-control`, `/lap-line-tracker`) require successful authentication before exposing any functionality.

---

## Developer 2 (Backend Focus)

**Race Session & Timing**  
- [ ] Implement logic to start a race session:
  - Set `raceMode` to "Safe".
  - Start the race timer (10 min in production, 1 min in dev).
  - Emit real-time updates (e.g., `timeRemaining`) via Socket.IO.
- [ ] When the timer expires, automatically set the race mode to "Finish".
- [ ] Allow the Safety Official to manually end the race if needed before time expires.
- [ ] Once the race finishes and cars return to pit lane, implement a final "End Session" action that sets the mode to "Danger" and updates the system state accordingly.

**Race Modes & Events**  
- [ ] Implement endpoints or Socket.IO events for the Safety Official to switch between `Safe`, `Hazard`, `Danger`, and `Finish` modes during the race.
- [ ] After setting `Finish`, ensure that no other modes can be applied.
- [ ] Notify all relevant clients (leader-board, race-flags, race-countdown) about mode changes in real time.

**Lap Recording Logic**  
- [ ] Implement logic so that when the Lap-line Observer presses a car’s button, the system records a lap crossing time.
- [ ] Calculate lap duration and update:
  - Current lap count for the car.
  - Fastest lap if this lap is quicker than the previously recorded best.
- [ ] Stop accepting lap times once the race is ended (either by timer or manual session end).
- [ ] Continue to allow lap-time input after timer hits zero but before session is officially ended (since cars might cross after finish).

---

## Developer 3 (Frontend Focus, Some Backend Support)

**Employee Interfaces**  
- [x] `/front-desk` (Receptionist):
  - UI to view upcoming race sessions.
  - Add/Remove race sessions.
  - Add/Remove/Edit drivers (ensure unique names per session).
  - Assign cars to drivers.
  - Prompt for `receptionist_key` before establishing real-time connection.
  
- [ ] `/race-control` (Safety Official):
  - UI to select a session and start the race.
  - Buttons to change race mode (Safe, Hazard, Danger, Finish). 
  - End session button once cars are back in pit lane.
  - Prompt for `safety_key`. Done
  
- [x] `/lap-line-tracker` (Lap-line Observer):
  - Display large, easily tappable buttons for each car.
  - On button press, send lap crossing event.
  - Show “Race Ended” message once the race is finished.
  - Prompt for `observer_key`.

**Public Displays**  
- [ ] `/leader-board` (Spectators):
  - Display current race session’s cars/drivers sorted by fastest lap time.
  - Show race timer countdown.
  - Show current race mode indicator (flag icon/color).
  - After race ends, display final results until next race starts.
  - Include a button to toggle full-screen mode.
  
- [x] `/next-race` (Race Drivers):
  - Show next upcoming race session and assigned cars.
  - After the current race starts, automatically update to show the following session.
  - Full-screen mode toggle. // no need for this since f11 exists
  
- [x] `/race-countdown` (Race Drivers):
  - Show a large, clear countdown timer and current race mode. // No race mode needed
  - Full-screen mode toggle.
  
- [x] `/race-flags` (Race Drivers):
  - Display a full-screen flag screen (green, yellow, red, checkered).
  - Full-screen mode toggle. / no need for this since f11 exists

**Real-time Integration**  
- [ ] Connect all frontends to the server via Socket.IO.
- [ ] On receiving events (session updates, mode changes, time updates, lap times), update the UI instantly.
- [ ] No polling; rely solely on server-driven events.

**Frontend/Backend Coordination**  
- [ ] Work with backend developers to ensure data formats are compatible with frontend needs.
- [ ] Handle error states in UI (e.g., incorrect access key, missing sessions).

**Styling & UX**  
- [ ] Make large buttons for Lap-line Tracker easy to tap.
- [ ] Ensure public displays are readable on large screens.
- [ ] Provide clear error messages for authentication failures.
- [ ] Add a fullscreen toggle button on all public display interfaces.

---

## All Developers

**Testing & Validation**  
- [ ] Test full flow: create a session, add drivers, assign cars, start race, change modes, record laps, finish race, end session.
- [ ] Confirm all UIs update in real time and reflect the correct state.
- [ ] Test incorrect key entries and delayed error responses.

**Documentation**  
- [ ] Update `README.md` with:
  - Instructions to start the server (including environment variables).
  - How to run in dev and production modes.
  - A user guide with screenshots or steps showing how to configure and run a race.
  - Role-based instructions (how Receptionist uses front-desk, how Safety Official controls the race, etc.).

**Optional (Bonus)**  
- [ ] Persist historical data (beyond MVP).
- [ ] Additional UI polish or feature flags without altering core functionality.

---
