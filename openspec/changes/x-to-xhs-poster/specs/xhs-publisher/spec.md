## ADDED Requirements

### Requirement: Backend shall integrate with Xiaohongshu MCP service
The backend service SHALL communicate with the xhs-mcp service to publish formatted content.

#### Scenario: Successful publish
- **WHEN** user confirms publication via extension
- **THEN** backend SHALL call xhs-mcp publish endpoint with formatted content
- **AND** backend SHALL return success response with post ID

#### Scenario: MCP service unavailable
- **WHEN** xhs-mcp service is not reachable
- **THEN** backend SHALL return 503 to extension
- **AND** backend SHALL suggest user check MCP connection

### Requirement: Published content shall match AI output
The content sent to Xiaohongshu SHALL exactly match the AI-transformed content approved by user.

#### Scenario: Content verification
- **WHEN** backend receives publish confirmation from extension
- **THEN** backend SHALL use the exact content from AI transformation
- **AND** no additional modifications SHALL be made unless user explicitly requested

### Requirement: Backend shall handle publish errors gracefully
The backend service SHALL handle MCP errors and return meaningful feedback to the extension.

#### Scenario: Publish rejected by Xiaohongshu
- **WHEN** MCP returns a content policy violation
- **THEN** backend SHALL return 422 to extension with violation reason
- **AND** user SHALL be able to modify and retry

#### Scenario: Publish timeout
- **WHEN** MCP does not respond within 30 seconds
- **THEN** backend SHALL return 504 to extension
- **AND** backend SHALL automatically retry once after 5 seconds

### Requirement: Backend shall support optional image attachment
The backend service SHALL support passing image URLs to MCP for inclusion in the Xiaohongshu post.

#### Scenario: Post with images
- **WHEN** original tweet contained images AND user enabled image attachment
- **THEN** backend SHALL pass image URLs to MCP
- **AND** MCP SHALL handle image download and upload to Xiaohongshu

#### Scenario: Post without images
- **WHEN** original tweet had no images OR user disabled image attachment
- **THEN** backend SHALL publish text-only post
- **AND** no image URLs SHALL be sent to MCP
