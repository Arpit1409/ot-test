# Operational Transformation (OT) Playground

A simple, interactive web application to demonstrate how **Operational Transformation** works. This project visualizes how real-time collaborative applications (like Google Docs) handle concurrent edits and network delays without losing data.

## Features

- **Dual-Editor Interface**: Simulates two users ("Alice" and "Bob") editing the same document.
- **Network Visualization**: Watch "packets" (operations) fly between clients.
- **Conflict Simulation**: 
    - Pause outgoing messages to queue them up.
    - Type conflicting text in both editors.
    - Unpause to watch OT resolve the conflict and converge the documents.
- **Log Inspector**: See the raw `transform` operations happening in real-time.

## How to Run

Since this is a vanilla JavaScript project with no build steps:

1. **Clone/Download** this folder.
2. Open `index.html` in your web browser.

That's it!

## Concepts Implemented

### 1. Operation Transformation
The core algorithm adapts an incoming operation based on concurrent operations that have already happened locally.
- **Insert vs Insert**: Shifts index if needed.
- **Insert vs Delete**: Adjusts index to account for missing/added characters.

### 2. Vector Clocks (Simplified)
Each client tracks:
- `local`: How many ops I have generated.
- `remote`: How many ops I have processed from you.
This allows the client to determine exactly which history items are "concurrent" with an incoming message.

### 3. FIFO Network Queue
A simulated network layer guarantees that operations are delivered in order (FIFO), even when released in a burst, to prevent race conditions that would break OT consistency.

## Project Structure

- `index.html`: Main UI layout.
- `src/style.css`: Styling and animations.
- `src/ot.js`: Pure functions for the OT algorithm (`transform`, `apply`).
- `src/app.js`: Client logic, state management, and network simulation.
