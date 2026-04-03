## ADDED Requirements

### Requirement: User can stage text content for later image generation
The system SHALL allow users to store text content (title, body, tags) in a staging buffer for later image generation.

#### Scenario: User stages new content
- **WHEN** user invokes the staging command with title and body text
- **THEN** the system stores the content in `data/xhs-staging/staged.json`

#### Scenario: User views currently staged content
- **WHEN** user requests to view staged content
- **THEN** the system displays the current staged title, body, and tags

#### Scenario: User clears staged content
- **WHEN** user invokes the clear command
- **THEN** the system removes the staged content and any associated generated images

### Requirement: Staged content supports metadata
The system SHALL store metadata alongside the text content including timestamp and status.

#### Scenario: Staged content includes timestamp
- **WHEN** content is staged
- **THEN** the system records the staging timestamp in ISO8601 format
