## ADDED Requirements

### Requirement: Content script shall extract tweet data
The content script SHALL extract structured data from X platform tweet pages including author, text content, timestamp, and media URLs.

#### Scenario: Extract single tweet
- **WHEN** user is viewing a single tweet page (twitter.com/user/status/id)
- **THEN** content script SHALL extract: author name, author handle, tweet text, publish time, media URLs (images)

#### Scenario: Extract tweet thread
- **WHEN** user is viewing a thread (multiple connected tweets)
- **THEN** content script SHALL extract all tweets in the thread in order
- **AND** each tweet SHALL include its own author, text, timestamp, and media

### Requirement: Content script shall handle dynamic content
The content script SHALL wait for X platform's dynamic content to fully load before extraction.

#### Scenario: Content not fully loaded
- **WHEN** page is still loading (network activity indicator present)
- **THEN** content script SHALL wait up to 5 seconds for content to load
- **AND** content script SHALL retry extraction after wait

#### Scenario: Content extraction fails
- **WHEN** critical elements cannot be found on the page
- **THEN** content script SHALL return a partial result with error flag
- **AND** the error SHALL indicate what data was missing

### Requirement: Content script shall extract media URLs
The content script SHALL extract direct URLs to images displayed in tweets.

#### Scenario: Tweet with images
- **WHEN** tweet contains one or more images
- **THEN** content script SHALL extract the full-resolution image URLs
- **AND** URLs SHALL be returned as an array in the extracted data

#### Scenario: Tweet without images
- **WHEN** tweet contains no images
- **THEN** content script SHALL return an empty array for media URLs
- **AND** extraction SHALL still succeed for text content
