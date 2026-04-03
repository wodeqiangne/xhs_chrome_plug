## Context

The current Xiaohongshu posting workflow requires users to prepare images separately before publishing. A new `baoyu-xhs-images` skill has been added that can generate engaging infographic images from text content. This design proposes integrating the text staging, image generation, and posting workflows into a unified experience.

## Goals / Non-Goals

**Goals:**
- Enable users to stage text content before generating images
- Seamlessly integrate `baoyu-xhs-images` skill for image generation from staged text
- Use generated images as cover images when publishing to Xiaohongshu
- Support both immediate generation + posting and staged workflow

**Non-Goals:**
- Modify the internal workings of `baoyu-xhs-images` skill
- Change the existing `post-to-xhs` API signatures
- Handle image storage/management beyond the immediate posting flow

## Decisions

### 1. Text Staging Storage
**Decision**: Use a simple JSON file in the project directory (`data/xhs-staging/`) for text content buffering.

**Rationale**: This is a CLI tool context with no database. File-based staging is simple, persists across sessions, and can be easily inspected or modified by users.

### 2. Image Generation Trigger
**Decision**: Images are generated on-demand via explicit command, not automatically on staging.

**Rationale**: Image generation may be time-consuming and may require user confirmation for style choices. Explicit trigger gives users control over when generation happens.

### 3. Generated Images Location
**Decision**: Store generated images in `data/xhs-staging/generated/` directory.

**Rationale**: Keeps staging area self-contained. Images are stored locally and can be reviewed before posting.

### 4. Integration with `post-to-xhs`
**Decision**: When publishing, if staged images exist for the content, use them as cover images automatically.

**Rationale**: Minimal changes to existing posting flow. The posting function checks for staged images first, falling back to existing behavior if none exist.

## Risks / Trade-offs

- **[Risk] Large text content** → Generated images may be large; limit text content size or warn users
- **[Risk] Image generation failure** → Provide clear error messages and fallback to manual image selection
- **[Trade-off] File-based storage** → Not concurrent-access safe; document single-user assumption

## Open Questions

- Should staging support multiple pending items (queue) or just one active item?
- What happens if user stages new content while images for previous content are still pending?
