## Why

Currently, when posting to Xiaohongshu (小红书), users need to manually prepare images separately. The new `baoyu-xhs-images` skill can generate engaging infographic images from text content, but there's no integration with the posting workflow to use these generated images automatically.

## What Changes

- Add text content staging capability before image generation
- Integrate `baoyu-xhs-images` skill to convert staged text into images
- Use generated images as cover images in Xiaohongshu post publishing
- Support both immediate generation + posting and staged workflow

## Capabilities

### New Capabilities

- `xhs-text-staging`: Text content staging buffer that holds the text to be published before image generation. Supports content preview, editing, and queue management.
- `xhs-image-generation-workflow`: Integration between text staging and `baoyu-xhs-images` skill. Orchestrates the flow from staged text → image generation → publish-ready state.
- `xhs-image-posting`: Enhanced posting flow that uses generated images as cover images instead of requiring manually uploaded images.

### Modified Capabilities

- `post-to-xhs`: Add option to use pre-generated images from staging area as post cover images

## Impact

- New skill dependency: `baoyu-xhs-images`
- Modified skill: `post-to-xhs` (xhs-posting)
- New data flow: Text → Staging → Image Generation → Post Publishing
