---
description: Download a Confluence wiki page and convert it to a local BRD document with images and wiki backlinks
---

Invoke the import-brd skill.

Given a Confluence wiki URL, use the Atlassian MCP tools to:

1. Parse the URL to extract pageId and cloudId.
2. Fetch the page content and metadata via `getConfluencePage` (use `contentFormat: "markdown"`).
3. Discover and fetch child pages via `getConfluencePageDescendants`.
4. Download all embedded images via `read_url_content` and save to `images/` directory.
5. Convert the content to BRD-structured markdown with proper frontmatter (Page ID, Version, Last Updated, Source URL).
6. Create a versioned snapshot file following the `v<N>.0-<DD-MM-YYYY>.md` naming convention.
7. Create an Appendix section with backlinks to the original wiki, sync metadata, and image download status.
8. Write files to the specified target directory following the established BRD structure.
9. Suggest additions to the parent `README.md` module table (do not auto-modify).
10. Present a summary of what was imported (pages, requirements, images).
