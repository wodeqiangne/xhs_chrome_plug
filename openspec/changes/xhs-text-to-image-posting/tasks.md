## 1. Text Staging Infrastructure

- [x] 1.1 Create `data/xhs-staging/` directory structure
- [x] 1.2 Implement staging data model (staged.json with title, body, tags, timestamp, status)
- [x] 1.3 Create `stage-content` command to save text to staging buffer
- [x] 1.4 Create `view-staged` command to display current staged content
- [x] 1.5 Create `clear-staged` command to remove staged content and generated images

## 2. Image Generation Workflow

- [x] 2.1 Integrate `baoyu-xhs-images` skill invocation from staged content
- [x] 2.2 Save generated images to `data/xhs-staging/generated/` directory
- [x] 2.3 Update staging file to link generated image paths
- [x] 2.4 Create `generate-images` command to trigger image generation

## 3. Posting Integration

- [x] 3.1 Modify `post-to-xhs` skill to check for staged generated images
- [x] 3.2 Pass generated image path to posting function when available
- [x] 3.3 Implement fallback flow when no generated images exist
- [x] 3.4 Create `publish-staged` command to publish with generated images

## 4. Testing and Verification

- [x] 4.1 Test full workflow: stage → generate → publish
- [x] 4.2 Verify error handling when image generation fails
- [x] 4.3 Test fallback behavior when no staged content exists
