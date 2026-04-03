## ADDED Requirements

### Requirement: Content summarizer for image generation
When generating a text image for Xiaohongshu publishing (no images provided), the system SHALL use AI to summarize the content to 30 characters or less before image generation.

#### Scenario: Summarize short content
- **WHEN** content is 30 characters or less
- **THEN** use original content directly without summarization

#### Scenario: Summarize long content
- **WHEN** content exceeds 30 characters
- **THEN** call Claude AI to summarize to 30 characters or less

#### Scenario: AI summarization failure
- **WHEN** AI summarization fails or times out
- **THEN** fall back to truncating content to 200 characters

#### Scenario: Empty content
- **WHEN** content is empty or whitespace only
- **THEN** use a default placeholder text "小红书分享"
