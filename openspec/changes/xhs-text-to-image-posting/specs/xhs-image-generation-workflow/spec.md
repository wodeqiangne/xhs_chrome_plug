## ADDED Requirements

### Requirement: User can generate images from staged content using baoyu-xhs-images skill
The system SHALL invoke the `baoyu-xhs-images` skill to convert staged text into images.

#### Scenario: Generate images from staged content
- **WHEN** user invokes generate command with staged content
- **THEN** the system calls `baoyu-xhs-images` skill with the staged title and body text
- **AND** saves generated images to `data/xhs-staging/generated/`

#### Scenario: Generation creates multiple images
- **WHEN** generation produces multiple images (as supported by baoyu-xhs-images)
- **THEN** all images are stored with sequential naming (e.g., `generated_01.jpg`, `generated_02.jpg`)

### Requirement: Generated images are linked to staged content
The system SHALL maintain a link between staged content and generated images.

#### Scenario: Generated images reference staging ID
- **WHEN** images are generated
- **THEN** the staging file is updated to reference the generated image paths
