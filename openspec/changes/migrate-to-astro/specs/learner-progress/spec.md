# Spec Delta

## ADDED Requirements

### Requirement: Progress saved before the migration carries over
Progress and code drafts saved in the learner's browser before the migration SHALL be read unchanged after it: every block completed before still counts as completed, and every saved draft is still restored.

#### Scenario: Returning learner after the migration
- **WHEN** a learner who completed lessons and saved drafts on the earlier site opens the migrated site in the same browser
- **THEN** the course map, lesson pages and dashboard show the same completed lessons and activities, and each exercise shows its saved draft
