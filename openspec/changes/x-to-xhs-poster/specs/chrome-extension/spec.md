## ADDED Requirements

### Requirement: Extension shall provide content extraction UI
The Chrome extension SHALL provide a popup interface that allows users to extract content from the currently active X platform page.

#### Scenario: User clicks extension icon on X platform page
- **WHEN** user clicks the extension icon while viewing an X platform page
- **THEN** extension SHALL display a popup with extracted content preview

#### Scenario: User clicks extension icon on non-X platform page
- **WHEN** user clicks the extension icon while viewing a non-X platform page
- **THEN** extension SHALL display a message indicating the page is not supported

### Requirement: Extension shall communicate with backend service
The extension SHALL send extracted content to the backend service for AI processing via HTTP POST request.

#### Scenario: Successful content submission
- **WHEN** user clicks "Summarize & Post" button after content is extracted
- **THEN** extension SHALL send a POST request to backend with the extracted content
- **AND** extension SHALL display loading state while waiting for response

#### Scenario: Backend returns processed content
- **WHEN** backend returns 200 with processed content
- **THEN** extension SHALL display the converted Xiaohongshu style content
- **AND** extension SHALL show "Publish to Xiaohongshu" button

#### Scenario: Backend returns error
- **WHEN** backend returns error response
- **THEN** extension SHALL display the error message to user
- **AND** extension SHALL allow user to retry

### Requirement: Extension shall support manual content input
The extension SHALL allow users to manually paste or edit content when automatic extraction fails.

#### Scenario: User pastes manual content
- **WHEN** user pastes text into the manual input field
- **THEN** extension SHALL make the "Summarize & Post" button active
- **AND** extension SHALL send the manually entered content to backend
