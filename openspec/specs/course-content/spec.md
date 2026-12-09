# course-content Specification
## Purpose

Defines how the Rust course curriculum is organized into levels and lessons, the typed content blocks a lesson is made of, and the content for Levels 1 to 7.

## Requirements
### Requirement: Curriculum is organized into ordered levels and lessons
The course SHALL organize content into ordered levels, each containing ordered lessons. Every level and lesson MUST have a unique, stable identifier, a title, and a short description.

#### Scenario: Levels and lessons appear in defined order
- **WHEN** the curriculum is loaded
- **THEN** levels are listed in their defined order and each level's lessons are listed in their defined order

#### Scenario: Identifiers are unique
- **WHEN** two lessons are defined with the same identifier
- **THEN** content validation fails and reports the duplicated identifier

### Requirement: Lessons are composed of typed content blocks
Each lesson SHALL be defined as data consisting of an ordered list of content blocks. Supported block types MUST be: text, diagram, multiple-choice, fill-in-the-blank, code exercise, and checkpoint.

#### Scenario: Unsupported block type
- **WHEN** a lesson contains a block with an unknown type
- **THEN** content validation fails and reports the lesson identifier and the block position

### Requirement: Question blocks carry answers and explanations
Multiple-choice blocks SHALL define a prompt, two or more options, exactly one correct option, and an explanation. Fill-in-the-blank blocks SHALL define a prompt containing one or more blanks, the accepted answers per blank, and an explanation.

#### Scenario: Multiple-choice without a correct option
- **WHEN** a multiple-choice block defines no correct option or more than one
- **THEN** content validation fails for that block

### Requirement: Code exercise blocks define starter code and grading tests
Code exercise blocks SHALL define instructions, starter code, and hidden grading tests. A code exercise MAY be marked as a "fix the compiler error" challenge, in which case its starter code MUST fail to compile.

#### Scenario: Reference solution passes grading
- **WHEN** an exercise's reference solution is graded against its hidden tests
- **THEN** all hidden tests pass

#### Scenario: Fix-the-error starter fails to compile
- **WHEN** the starter code of a "fix the compiler error" challenge is compiled
- **THEN** compilation fails with at least one compiler error

### Requirement: Checkpoint blocks give the files and command for a local milestone
A checkpoint block SHALL define non-empty instructions, a command to run locally, and MAY define a list of files to copy into the learner's project. Each file SHALL have a non-empty, relative path and non-empty contents.

#### Scenario: Learner reports a checkpoint done
- **WHEN** the learner completes the local work described by a checkpoint and reports it done
- **THEN** the checkpoint is recorded as completed

### Requirement: MVP curriculum content
The MVP SHALL ship Level 1 "Beginner" with lessons: Hello Cargo & Rust; Variables & mutability; Scalar & compound types; Functions & expressions; Control flow; String basics. It SHALL ship Level 2 "Core" with lessons: Ownership & moves; Borrowing & references; Slices; Structs & methods; Enums & Option; match & if let. All content MUST be in English.

#### Scenario: Every MVP lesson is complete
- **WHEN** any MVP lesson is inspected
- **THEN** it contains at least one text block, at least one multiple-choice or fill-in-the-blank block, and at least one code exercise block

#### Scenario: Ownership lessons include visual diagrams
- **WHEN** the "Ownership & moves" or "Borrowing & references" lesson is inspected
- **THEN** it contains at least one diagram block illustrating stack and heap ownership or references

### Requirement: Level 3 curriculum content
The course SHALL ship Level 3 "Intermediate", after Level 2, with lessons: Vectors; Strings in depth; Hash maps; Error handling with Result; Generics; Traits. Each lesson SHALL meet the same completeness rule as the MVP lessons and include at least one "fix the compiler error" challenge. All content MUST be in English.

#### Scenario: Level 3 lessons are listed in order
- **WHEN** the course map is shown
- **THEN** Level 3 "Intermediate" follows Level 2 and lists the six lessons in the order above

### Requirement: Level 4 curriculum content
The course SHALL ship Level 4 "Idiomatic Rust", after Level 3, with lessons: Lifetimes; Closures; Iterators; Modules. Each lesson SHALL meet the same completeness rule as the MVP lessons and include at least one "fix the compiler error" challenge. All content MUST be in English.

#### Scenario: Level 4 lessons are listed in order
- **WHEN** the course map is shown
- **THEN** Level 4 "Idiomatic Rust" follows Level 3 and lists its lessons in the order above

### Requirement: Level 5 curriculum content
The course SHALL ship Level 5 "Advanced", after Level 4, with lessons: Box and the heap; Rc and RefCell; Threads and channels; Shared state with Arc and Mutex. Each lesson SHALL meet the same completeness rule as the MVP lessons and include at least one "fix the compiler error" challenge. All content MUST be in English.

#### Scenario: Level 5 lessons are listed in order
- **WHEN** the course map is shown
- **THEN** Level 5 "Advanced" follows Level 4 and lists its lessons in the order above

### Requirement: Level 6 curriculum content
The course SHALL ship Level 6 "Expert", after Level 5, with lessons: Advanced patterns; Declarative macros; Async and await; Running futures concurrently. Each lesson SHALL meet the same completeness rule as the MVP lessons and include at least one "fix the compiler error" challenge. All content MUST be in English.

#### Scenario: Level 6 lessons are listed in order
- **WHEN** the course map is shown
- **THEN** Level 6 "Expert" follows Level 5 and lists its lessons in the order above

### Requirement: Level 7 curriculum content
The course SHALL ship Level 7 "Traits in depth", after Level 6, with lessons: Associated types; Operator overloading; Deref and Drop; Unsafe Rust. Each lesson SHALL meet the same completeness rule as the MVP lessons and include at least one "fix the compiler error" challenge. All content MUST be in English.

#### Scenario: Level 7 lessons are listed in order
- **WHEN** the course map is shown
- **THEN** Level 7 "Traits in depth" follows Level 6 and lists its lessons in the order above

### Requirement: Level 8 curriculum content
The course SHALL ship Level 8 "Capstone", after Level 7. Every capstone lesson SHALL include at least one graded multiple-choice or fill-in-the-blank block and SHALL end with a checkpoint block. The level grows one lesson at a time, starting with: Leave the browser; Model and commands; Save to disk; Organize and test. All content MUST be in English.

#### Scenario: Level 8 lessons are listed in order
- **WHEN** the course map is shown
- **THEN** Level 8 "Capstone" follows Level 7 and lists its lessons in the order above
