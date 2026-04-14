# Gesture Slicer

A gesture-controlled 3D shape-slicing game inspired by Fruit Ninja, built with Next.js, React Three Fiber, and MediaPipe hand tracking.

---

## Setup & Run

```bash
cd "Gesture Game"
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser that has camera access (Chrome recommended).

---

## How to Play

1. Click **Start Game** and allow camera access when prompted
2. A short tutorial will appear — hold your hand in front of the camera until it's detected
3. **Swipe your index finger** across falling 3D shapes to slice them
4. Each missed shape costs one life (❤️). Lose all 3 → Game Over
5. Press **Space** or the **⏸** button (top-right) to pause at any time

### Tips

- Good lighting and a plain background improve hand detection
- Watch the **Camera Tracking UI** (bottom-right) — the green dot confirms your hand is detected
- Faster swipes score more reliably — commit to the motion

---

## Tech Stack

| Concern         | Library                                                 |
| --------------- | ------------------------------------------------------- |
| Framework       | Next.js 16, TypeScript 5, Tailwind CSS 4                |
| Hand tracking   | `@mediapipe/tasks-vision`                               |
| 3D rendering    | `@react-three/fiber` + `three.js` + `@react-three/drei` |
| Physics         | `@react-three/rapier`                                   |
| Post-processing | `@react-three/postprocessing` (Bloom)                   |
| State           | `zustand` + `immer`                                     |

---

## HCI Design Principles Analysis

This project was evaluated against the core Human-Computer Interaction frameworks from **Alan Dix et al.**, **Shneiderman's 8 Golden Rules**, **Nielsen's 10 Usability Heuristics**, and **Norman's 7 Principles**.

---

### 1. Learnability (Dix et al.)

| Principle            | Assessment | Notes                                                                                                                                                                                        |
| -------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Predictability**   | ✅ Strong  | Inspired by Fruit Ninja — after one interaction, users can anticipate "wave hand = cut shape"                                                                                                |
| **Synthesizability** | ⚠️ Partial | Sword trail shows where the hand moved; score changes confirm slices. Without it, users can't tell if a miss was tracking failure vs. wrong motion — addressed by the camera UI status badge |
| **Familiarity**      | ✅ Strong  | Fruit Ninja is a cultural reference; hand-as-blade is a natural real-world metaphor; lightsaber visual is widely recognised                                                                  |
| **Generalizability** | ✅ Strong  | Once learned, the gesture applies identically to all 7 shape types                                                                                                                           |
| **Consistency**      | ✅ Strong  | All shapes fall, react, and split the same way; sword always tracks the same landmark (index finger tip)                                                                                     |

---

### 2. Flexibility (Dix et al.)

| Principle              | Assessment              | Notes                                                                                                                          |
| ---------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Dialog Initiative**  | ⚠️ Weak                 | Shapes spawn at system-chosen times and positions. The user is purely reactive. Difficulty selector gives partial user control |
| **Multi-threading**    | ✅ Strong (system-side) | Physics, gesture tracking, rendering, and UI all run concurrently                                                              |
| **Task Migratability** | ⚠️ Partial              | Pause feature (Space / ⏸) lets users temporarily take back control                                                             |
| **Substitutivity**     | ❌ Missing              | No fallback if camera is unavailable. A mouse/touch fallback would address this                                                |
| **Customizability**    | ⚠️ Minimal              | Difficulty selector is the only user-configurable option                                                                       |

---

### 3. Robustness (Dix et al.)

| Principle            | Assessment  | Notes                                                                                                         |
| -------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| **Observability**    | ✅ Improved | Score/lives on HUD; camera feed + green/gray status badge (bottom-right) surfaces tracking state in real time |
| **Recoverability**   | ✅ Improved | Pause feature (Space key + ⏸ button) allows recovery from bad positions; restart resets all state cleanly     |
| **Responsiveness**   | ✅ Strong   | 60fps target; sub-50ms sword latency; shape split + particle burst give immediate feedback                    |
| **Task Conformance** | ✅ Strong   | The system does exactly what users want — cut flying shapes with their hand                                   |

---

### Shneiderman's 8 Golden Rules

| Rule                                   | Assessment                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1. Strive for consistency              | ✅ All shapes behave identically; same gesture always produces same result                               |
| 2. Enable shortcuts for frequent users | ⚠️ Partial — Space key to pause is the only shortcut                                                     |
| 3. Offer informative feedback          | ✅ Score updates immediately; shapes split with particle effects; tracking badge confirms hand detection |
| 4. Design dialogs to yield closure     | ✅ Game Over screen with final score; each slice has a satisfying split animation                        |
| 5. Offer error prevention              | ✅ Tutorial guides users before play begins; tracking UI shows detection quality before shapes arrive    |
| 6. Permit easy reversal of actions     | ⚠️ N/A in real-time game; pause/restart provides macro-level recovery                                    |
| 7. Support internal locus of control   | ⚠️ Shapes spawn on system schedule; pause + difficulty selector restore some user agency                 |
| 8. Reduce short-term memory load       | ✅ Visual sword + trail makes the interaction mechanism continuously visible                             |

---

### Nielsen's 10 Usability Heuristics

| Heuristic                                       | Assessment                                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1. Visibility of system status                  | ✅ Score, lives, tracking status badge, camera feed all visible                                   |
| 2. Match system and real world                  | ✅ Cutting gesture mirrors real-world blade motion; lightsaber metaphor is universally understood |
| 3. User control and freedom                     | ✅ Pause (Space / ⏸), restart, quit to menu all available                                         |
| 4. Consistency and standards                    | ✅ Standard game conventions: lives, score, game over screen                                      |
| 5. Error prevention                             | ✅ Tutorial confirms camera + hand detection before gameplay begins                               |
| 6. Recognition over recall                      | ✅ Sword trail makes the interaction visible at all times                                         |
| 7. Flexibility and efficiency                   | ⚠️ Single input mode; difficulty selector is the only efficiency lever                            |
| 8. Aesthetic and minimalist design              | ✅ Dark background + glowing geometry keeps focus on action; HUD is minimal                       |
| 9. Help users recognise and recover from errors | ✅ Tracking badge shows "No hand detected" in real time; pause allows repositioning               |
| 10. Help and documentation                      | ✅ Tutorial overlay gives contextual in-game guidance before play starts                          |

---

### Norman's 7 Principles

| Principle                                     | Assessment                                                                                               |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1. Use knowledge in the world and in the head | ✅ Sword trail provides continuous world-knowledge; Fruit Ninja familiarity = head knowledge             |
| 2. Simplify task structure                    | ✅ One action (wave hand), no complex sequences, no mode switching during play                           |
| 3. Make things visible                        | ✅ Sword visible at all times; tracking status surfaced via camera UI; score/lives always on HUD         |
| 4. Get mappings right                         | ✅ Hand right → sword right (X-axis mirroring correctly compensated in coordinate mapping)               |
| 5. Exploit constraints                        | ⚠️ Shapes only fall from top (constrains interaction space); no constraint guides gesture precision      |
| 6. Design for error                           | ✅ Tutorial prevents first-time failures; tracking UI shows when tracking is lost; pause allows recovery |
| 7. When all else fails — standardise          | ✅ Follows established Fruit Ninja + mobile game conventions throughout                                  |

---

### Strengths vs. Identified Gaps

**Strengths:**

- Fruit Ninja familiarity gives instant learnability — zero learning curve for users who know the original
- Direct hand → sword mapping (Norman's "get mappings right") is as natural as possible for a web app
- Visual feedback loop (trail, split, particles, score pop) is rich and immediate
- Dark aesthetic with glowing geometry keeps cognitive load minimal during play
- Tutorial, pause, and tracking UI address the three biggest HCI gaps from the initial analysis

**Remaining gaps:**

- **No fallback input** — if the camera is unavailable, the game cannot be played (Substitutivity)
- **System drives the pace** — shapes spawn on a fixed timer, leaving the user reactive (Dialog Initiative)
- **No lighting guidance** — no tips shown if MediaPipe struggles in poor lighting conditions

---

_Built for the HCI module — demonstrating gesture interaction, 3D rendering, and real-time feedback design._
