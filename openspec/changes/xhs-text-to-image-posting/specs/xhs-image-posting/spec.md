## ADDED Requirements

### Requirement: User can publish to Xiaohongshu using generated images as cover
The system SHALL use generated images from the staging area as cover images when publishing to Xiaohongshu.

#### Scenario: Publish with staged images
- **WHEN** user invokes publish command for staged content that has generated images
- **THEN** the system uses the generated images as cover images in the post

#### Scenario: Publish falls back to manual images if no generated images exist
- **WHEN** user invokes publish command but no generated images exist for staged content
- **THEN** the system prompts user to provide images manually or generate them first

### Requirement: Generated image path is passed to posting function
The system SHALL pass the generated image path(s) to the `post-to-xhs` skill for cover image selection.

#### Scenario: First generated image used as cover
- **WHEN** multiple images are generated
- **THEN** the first image (`generated_01.jpg`) is used as the primary cover image
