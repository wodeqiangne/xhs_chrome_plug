## ADDED Requirements

### Requirement: User can paste screenshot as image
The system SHALL allow users to paste a screenshot from clipboard as the image for Xiaohongshu publishing.

#### Scenario: Paste single image
- **WHEN** user copies a screenshot and presses Ctrl/Cmd+V in the popup
- **THEN** system SHALL detect the image in clipboard and display it in the preview area

#### Scenario: Paste multiple images
- **WHEN** user pastes multiple images sequentially
- **THEN** system SHALL display all pasted images in order

#### Scenario: Paste non-image content
- **WHEN** user pastes text content (not an image)
- **THEN** system SHALL ignore the paste event and show no change

#### Scenario: Clear pasted images
- **WHEN** user clicks a "clear" button on a pasted image
- **THEN** system SHALL remove that image from the list

### Requirement: Publish with pasted images
The system SHALL send pasted images to the backend for Xiaohongshu publishing.

#### Scenario: Publish with images
- **WHEN** user has pasted images and clicks publish
- **THEN** system SHALL send images (as base64) to backend /api/publish endpoint

#### Scenario: Publish text only (no images)
- **WHEN** user has no pasted images and clicks publish
- **THEN** system SHALL use existing text-to-image generation logic
