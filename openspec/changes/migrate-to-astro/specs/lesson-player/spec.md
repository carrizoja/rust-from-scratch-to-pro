# Spec Delta

## MODIFIED Requirements

### Requirement: Lesson page renders all blocks in order
Each lesson SHALL have its own page at `/lessons/<lesson identifier>/` that renders every block of that lesson in its defined order. The earlier address `lesson.html?id=<lesson identifier>` SHALL forward to the lesson's page, so links shared before the change keep working.

#### Scenario: Valid lesson identifier
- **WHEN** the learner opens `/lessons/<id>/` for an existing lesson identifier
- **THEN** the lesson title and all of its blocks are displayed in order

#### Scenario: Unknown lesson identifier
- **WHEN** the learner opens a lesson address whose identifier does not exist
- **THEN** a "lesson not found" message is shown with a link back to the course map

#### Scenario: Earlier address
- **WHEN** the learner opens `lesson.html?id=ownership-moves`
- **THEN** they arrive at `/lessons/ownership-moves/`

#### Scenario: Earlier address with an unknown identifier
- **WHEN** the learner opens `lesson.html?id=` with an identifier that does not exist, or with no identifier
- **THEN** a "lesson not found" message is shown with a link back to the course map

## ADDED Requirements

### Requirement: Lesson content is readable before scripts run
The course map's levels and lessons, and each lesson's text, diagrams, questions, code exercise instructions and checkpoint instructions, SHALL be present in the page's HTML. Scripts SHALL only add interactivity and saved progress.

#### Scenario: Scripts unavailable
- **WHEN** a lesson page loads with scripts disabled or before they finish loading
- **THEN** the lesson title, its text and every question's prompt and options are visible

### Requirement: Saved progress appears without layout shift
Completion indicators on the course map, lesson pages and dashboard SHALL reserve their space in the page's HTML, so that showing saved progress after load does not move other content.

#### Scenario: Returning learner
- **WHEN** a learner with saved progress opens the course map
- **THEN** each lesson's completion indicator appears in place, and no other content on the page moves
