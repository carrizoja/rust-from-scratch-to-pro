# lesson-player Specification
## Purpose

Covers what the learner sees and does in the course: the course map, rendering a lesson's blocks, answering questions with immediate feedback, and moving between lessons.

## Requirements
### Requirement: Course map lists all levels and lessons
The course map page SHALL list every level and its lessons in curriculum order, showing each lesson's title and completion status, and link each lesson to its lesson page.

#### Scenario: Learner opens the course map
- **WHEN** the learner opens the home page
- **THEN** all levels and lessons are shown in order with a completed or not-completed indicator per lesson

### Requirement: Lesson page renders all blocks in order
The lesson page SHALL be addressable by lesson identifier and render every block of that lesson in its defined order.

#### Scenario: Valid lesson identifier
- **WHEN** the learner opens the lesson page for an existing lesson identifier
- **THEN** the lesson title and all of its blocks are displayed in order

#### Scenario: Unknown lesson identifier
- **WHEN** the learner opens the lesson page with an identifier that does not exist
- **THEN** a "lesson not found" message is shown with a link back to the course map

### Requirement: Multiple-choice answers get immediate feedback
When the learner selects and submits a multiple-choice option, the player SHALL indicate whether it is correct and show the block's explanation. The learner MUST be able to retry after a wrong answer.

#### Scenario: Correct answer
- **WHEN** the learner submits the correct option
- **THEN** the option is marked correct, the explanation is shown, and the block is recorded as answered correctly

#### Scenario: Wrong answer then retry
- **WHEN** the learner submits a wrong option
- **THEN** the option is marked incorrect, the explanation is shown, and the learner can submit another option

### Requirement: Fill-in-the-blank answers get immediate feedback
When the learner submits a fill-in-the-blank block, the player SHALL compare each blank to its accepted answers, ignoring leading and trailing whitespace, and indicate which blanks are correct.

#### Scenario: All blanks correct
- **WHEN** every blank matches one of its accepted answers
- **THEN** the block is marked correct and the explanation is shown

#### Scenario: Some blanks wrong
- **WHEN** at least one blank does not match its accepted answers
- **THEN** the incorrect blanks are highlighted and the learner can edit and resubmit

### Requirement: Lesson navigation
Each lesson page SHALL provide links to the previous and next lesson in curriculum order and to the course map. The first lesson MUST have no previous link and the last lesson MUST have no next link.

#### Scenario: Navigate to next lesson
- **WHEN** the learner activates the "next" link on a lesson that is not the last
- **THEN** the following lesson in curriculum order opens

### Requirement: Pages work offline-from-playground
The course map, lesson text, diagrams, and question blocks SHALL remain fully usable when the Rust Playground is unreachable.

#### Scenario: Playground down
- **WHEN** the Rust Playground cannot be reached
- **THEN** the learner can still read lessons and answer multiple-choice and fill-in-the-blank blocks

### Requirement: Keyboard and screen-reader accessibility
All interactive controls SHALL be operable by keyboard, have accessible names, and announce answer feedback to assistive technologies.

#### Scenario: Keyboard-only answering
- **WHEN** a learner uses only the keyboard
- **THEN** they can select and submit a multiple-choice option and hear or see the feedback

### Requirement: Checkpoint blocks are self-reported
A checkpoint block SHALL show the instructions, a command to run locally, and any files to copy into the learner's project with a copy button. The learner SHALL mark the checkpoint done themselves, and the done state SHALL persist across reloads.

#### Scenario: Copy a file
- **WHEN** the learner activates the copy button for a checkpoint file
- **THEN** the file's contents are copied to the clipboard, or a message says the copy failed and the text can be selected manually

#### Scenario: Report done
- **WHEN** the learner activates "I've done this"
- **THEN** the checkpoint is marked completed and announced, the button reads "Done" and is marked unavailable, and keyboard focus stays on it

#### Scenario: Already done on reload
- **WHEN** a completed checkpoint is reopened
- **THEN** it shows the completed state and the "Done" button is marked unavailable (`aria-disabled`), so it stays focusable
