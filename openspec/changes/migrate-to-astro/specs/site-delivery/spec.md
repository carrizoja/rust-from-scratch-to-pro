# Spec Delta

## Purpose

Defines how the course is built, checked and published: which files are public, which checks must pass before a deploy, and how earlier addresses keep working.

## ADDED Requirements

### Requirement: Only the course is published
The published site SHALL contain only the pages and assets the course needs to run. Repository internals, including specifications, design documents, tests, scripts and capstone reference projects, MUST NOT be reachable on the published site.

#### Scenario: Internal file requested
- **WHEN** a visitor requests a repository path such as `/openspec/specs/lesson-player/spec.md` or `/tests/content.test.js` on the published site
- **THEN** the site responds with its "not found" page

#### Scenario: Course pages requested
- **WHEN** a visitor opens the course map, a lesson page or the dashboard
- **THEN** the page loads with all of its styles, scripts, fonts and images

### Requirement: Deploys are gated by checks
A deploy SHALL publish only a build for which the unit tests, the type check and content validation all pass. When any of them fails, the previously published site MUST stay live unchanged.

#### Scenario: Failing check
- **WHEN** a change that makes content validation fail reaches the main branch
- **THEN** the deploy stops without publishing, and the live site still serves the last good build

#### Scenario: Passing checks
- **WHEN** a change passes the tests, the type check and content validation
- **THEN** the new build is published

### Requirement: Published pages keep their quality baseline
Every published page SHALL keep the accessibility and performance baseline the course had before the migration: no automated accessibility violations in light or dark mode, and no layout shift caused by fonts or saved progress loading.

#### Scenario: Accessibility audit
- **WHEN** the course map, a lesson page or the dashboard is audited in light and in dark mode
- **THEN** no accessibility violations are reported
