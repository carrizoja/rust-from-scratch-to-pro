# learner-progress Specification
## Purpose

Tracks which questions, exercises, and lessons a learner has completed, keeps that state on the learner's own device across visits, and lets them reset it.

## Requirements
### Requirement: Block completion is recorded
The system SHALL record a question block as completed when it is answered correctly, a code exercise block as completed when it passes grading, and a checkpoint block as completed when the learner reports it done.

#### Scenario: Exercise passes
- **WHEN** a code exercise passes its hidden tests
- **THEN** that exercise is recorded as completed

#### Scenario: Learner reports a checkpoint done
- **WHEN** the learner reports a checkpoint done
- **THEN** the checkpoint is recorded as completed

### Requirement: Lesson completion is derived from its blocks
A lesson SHALL be completed when all of its question and code exercise blocks are completed.

#### Scenario: Last block completed
- **WHEN** the learner completes the final remaining question or exercise in a lesson
- **THEN** the lesson is marked completed and the course map shows it as completed

### Requirement: Progress persists on the learner's device
Progress SHALL persist in the learner's browser across page reloads and visits, without accounts or any server. Learner code drafts SHALL also persist per exercise.

#### Scenario: Reload keeps progress
- **WHEN** the learner completes a lesson and reloads the page
- **THEN** the lesson is still shown as completed

#### Scenario: Draft code restored
- **WHEN** the learner edits an exercise, leaves, and later returns to the lesson
- **THEN** the editor shows their last edited code

### Requirement: Progress summary
The course map SHALL show overall progress as completed lessons out of total lessons, per level and for the whole course.

#### Scenario: Partial progress
- **WHEN** the learner has completed 3 of the 6 Level 1 lessons
- **THEN** the course map shows "3 / 6" for Level 1

### Requirement: Learner dashboard
A "My progress" page, linked from the top bar of every page, SHALL report the learner's progress from the progress saved in their browser: lessons and activities completed for the whole course, completed activities per activity type (quizzes, fill in the blanks, code exercises, compiler error fixes) for the types the course uses, completed lessons per level, completed activities per lesson with each lesson's status, and a link to the next lesson. It SHALL not change stored progress.

#### Scenario: Partial progress
- **WHEN** the learner has completed every activity in lesson 1 and 2 of the 5 activities in lesson 2
- **THEN** the dashboard shows lesson 1 as "5 / 5" Completed, lesson 2 as "2 / 5" Up next, and a "Continue" link to lesson 2

#### Scenario: No progress yet
- **WHEN** the learner has not completed any activity
- **THEN** the dashboard says so and links to the first lesson

### Requirement: Progress reset
The learner SHALL be able to reset all progress and drafts after an explicit confirmation.

#### Scenario: Confirmed reset
- **WHEN** the learner confirms the reset
- **THEN** all completion state and drafts are cleared and the course map shows no lessons completed

#### Scenario: Cancelled reset
- **WHEN** the learner cancels the reset confirmation
- **THEN** progress is unchanged

### Requirement: Corrupted or unavailable storage is tolerated
If stored progress cannot be read or parsed, or browser storage is unavailable, the course SHALL remain usable, treating progress as empty and not crashing.

#### Scenario: Corrupted stored data
- **WHEN** the stored progress data is not valid
- **THEN** the course map loads with no lessons completed and the course stays usable
