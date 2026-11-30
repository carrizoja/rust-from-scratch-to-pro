# code-runner Specification
## Purpose

Lets learners edit Rust code in the browser, compile and run it with the real Rust compiler through the public Rust Playground, and have exercises graded by hidden tests.

## Requirements
### Requirement: Code editor with Rust highlighting
Each code exercise block SHALL present an editable code area pre-filled with the starter code, with Rust syntax highlighting, and a control to reset the code to the starter code.

#### Scenario: Reset code
- **WHEN** the learner activates "Reset" after editing
- **THEN** the editor content returns to the exercise's starter code

### Requirement: Run compiles and executes the learner's code
The "Run" action SHALL send the learner's code to the Rust Playground on the stable channel and display the program's standard output and the compiler or runtime standard error.

#### Scenario: Program runs successfully
- **WHEN** the learner runs code that compiles
- **THEN** the program's standard output is displayed and marked as a successful run
- **AND** the run is not presented as a correct answer; the learner is told to use Check to test their answer

#### Scenario: Compilation fails
- **WHEN** the learner runs code that does not compile
- **THEN** the compiler error output is displayed, including the error code (for example `E0382`)

### Requirement: Check grades the learner's code with hidden tests
The "Check" action SHALL combine the learner's code with the exercise's hidden tests, execute them in test mode on the Rust Playground, and report pass or fail. The hidden test source MUST NOT be displayed to the learner before they pass.

#### Scenario: All hidden tests pass
- **WHEN** the learner checks code that satisfies all hidden tests
- **THEN** the exercise is marked passed and recorded as completed

#### Scenario: Some hidden tests fail
- **WHEN** at least one hidden test fails
- **THEN** the exercise is marked not passed and the names of the failing tests are shown

#### Scenario: Code does not compile on check
- **WHEN** the learner checks code that does not compile
- **THEN** the exercise is marked not passed and the compiler errors are shown

### Requirement: Loading state during remote execution
While a Run or Check request is in progress, the block SHALL show a visible and announced loading state and MUST prevent duplicate submissions from that block.

#### Scenario: Double click on Run
- **WHEN** the learner activates "Run" twice before the first request finishes
- **THEN** only one request is sent and the controls are disabled until it finishes

### Requirement: Friendly handling of Playground unavailability
When the Playground request fails due to network error, timeout, rate limiting, or a server error, the block SHALL show a friendly message explaining that code execution needs an internet connection and the Playground service, and offer a retry. Requests MUST time out after a bounded duration.

#### Scenario: Learner is offline
- **WHEN** the learner activates "Run" without network access
- **THEN** a friendly "cannot reach the Rust Playground" message with a retry control is shown and no raw error is displayed

#### Scenario: Playground rate-limits the request
- **WHEN** the Playground responds with a rate-limit or server error status
- **THEN** a friendly message suggests waiting and retrying

### Requirement: Learner code is sent only to the Rust Playground
The learner's code SHALL be sent only to the official Rust Playground execution endpoint, and no personal data MUST be included in requests.

#### Scenario: Request contents
- **WHEN** a Run or Check request is sent
- **THEN** it contains only the code and execution settings (channel, mode, edition, crate type, test flag)
