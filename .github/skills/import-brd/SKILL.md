---
name: import-brd
description: Download Confluence wiki pages via Atlassian MCP and convert them to local BRD (Business Requirements Documents) with proper structure, downloaded images, and Appendix with backlinks to the original wiki. Use when user wants to import a Confluence page into the local documentation or create a new BRD module from a wiki URL.
---

# Import BRD

Download Confluence wiki pages via the Atlassian MCP server and convert them into local BRD (Business Requirements Documents) following the established directory structure. Downloads images, produces `index.md`, versioned snapshots, and an Appendix with backlinks to the original wiki.

## Prerequisites

- The `atlassian-mcp-server` MCP server must be configured and accessible.
- The user must provide a Confluence wiki URL or Page ID.
- The user must specify (or confirm) a target output directory.

## MCP Tools Used

| Tool | Purpose |
|------|---------|
| `getConfluencePage` | Fetch page body content, title, version, metadata |
| `getConfluencePageDescendants` | List child/descendant pages |
| `searchConfluenceUsingCql` | Find pages by CQL query (fallback for URL resolution) |
| `search` | Rovo search (alternative page discovery) |

## Process

### 1. Parse the Confluence URL

Extract identifiers from the user-provided URL. Support all common formats:

| URL Format | How to Extract |
|-----------|---------------|
| `https://<domain>.atlassian.net/wiki/spaces/<SPACE>/pages/<PAGE_ID>/<title>` | Extract `PAGE_ID` directly from the URL path |
| `https://<domain>.atlassian.net/wiki/x/<TINY_ID>` | Use `<TINY_ID>` as the `pageId` parameter (the MCP tool accepts tiny link IDs) |
| `https://<domain>.atlassian.net/wiki/spaces/<SPACE>/pages/<PAGE_ID>` | Extract `PAGE_ID` from the path |
| Raw Page ID (numeric) | Use directly |

**Cloud ID**: Use `4556ed1b-6dee-47c7-8973-1f7b872300b6` (NTL Digital wiki) unless the user specifies otherwise. You can also use the domain URL (e.g., `ntldigital.atlassian.net`) as the `cloudId` parameter.

### 2. Fetch the page content

Use the `getConfluencePage` MCP tool:

```
Tool: getConfluencePage
Arguments:
  cloudId: "4556ed1b-6dee-47c7-8973-1f7b872300b6"
  pageId: "<extracted PAGE_ID or TINY_ID>"
  contentFormat: "markdown"
```

From the response, capture:
- **Title** — page title
- **Body** — markdown content
- **Version** — version number
- **Last Updated** — ISO timestamp
- **Page ID** — confirmed numeric page ID
- **Space Key** — the Confluence space (e.g., `IB`)

### 3. Fetch child pages (if applicable)

Use `getConfluencePageDescendants` to discover children:

```
Tool: getConfluencePageDescendants
Arguments:
  cloudId: "4556ed1b-6dee-47c7-8973-1f7b872300b6"
  pageId: "<PAGE_ID>"
  depth: 1
```

For each child page found:
1. Fetch its content using `getConfluencePage` with `contentFormat: "markdown"`
2. If the child page has its own children, recurse (up to depth 3 to avoid runaway recursion)

Present the page tree to the user before proceeding:

```
Page tree discovered:
├── 📄 Main Page Title (PAGE_ID)
│   ├── 📄 Child Page 1 (CHILD_ID_1)
│   ├── 📄 Child Page 2 (CHILD_ID_2)
│   └── 📄 Child Page 3 (CHILD_ID_3)
│       └── 📄 Grandchild (GRANDCHILD_ID)
→ Import all 5 pages? (or specify which to include)
```

### 4. Download images and media

Scan the markdown body for image references. Confluence images typically appear as:

- `![](blob:https://media.staging.atl-paas.net/...)`  — Atlassian media blob URLs
- `![alt](https://<domain>.atlassian.net/wiki/download/...)` — Direct download URLs
- Inline `<custom>` or `<ac:image>` tags converted to markdown

**For each image reference:**

1. Generate a descriptive filename based on surrounding context: `images/<slug>-<N>.png`
2. **Attempt to download** the image using the `read_url_content` tool:
   - If download succeeds, save the image to the `images/` directory
   - If download fails (e.g., 403 Forbidden due to auth), keep the local path reference and log the failure
3. Replace the blob/media URL in the markdown with a local relative path:
   ```markdown
   ![Figure: <descriptive caption from context>](images/<slug>-<N>.png)
   ```
4. Add a `<!-- Source: <original URL> -->` HTML comment below each replaced image for traceability

**Fallback for failed downloads:**
- Add a note in the Appendix listing images that could not be downloaded automatically
- Include the original source URL so they can be manually downloaded from Confluence

### 5. Determine output directory structure

If the user specified a target directory (e.g., `life-documents/brd`), create a subdirectory using the convention:

```
<NN>-<kebab-case-slug>/
```

Where:
- `<NN>` — Next available number in the target directory (e.g., if `11-after-sales-process` exists, use `12`)
- `<kebab-case-slug>` — Derived from the page title, lowercased, spaces to hyphens

**Ask the user to confirm** the directory name before creating files.

If the user specifies an exact path (e.g., `life-documents/brd/12-new-feature/`), use it directly.

### 6. Write the BRD files

For each page, create files following the established BRD structure:

#### Main page → `index.md`

Use the [BRD-FORMAT.md](./BRD-FORMAT.md) template. The file structure is:

```markdown
# <Page Title>

> **Page ID**: <pageId>
> **Version**: <version>
> **Last Updated**: <ISO timestamp>
> **Source**: <original Confluence URL>

---

<converted markdown body content>

---

## Appendix

| **#** | **Item** | **Reference** |
| --- | --- | --- |
| 1 | Original Wiki Page | [<title>](<confluence URL>) |
| 2 | Confluence Space | [<space key>](https://<domain>.atlassian.net/wiki/spaces/<space>) |
| 3 | Parent Page | [<parent title>](<parent URL>) |

### Sync Metadata

| **Field** | **Value** |
|-----------|-----------|
| Cloud ID | `<cloudId>` |
| Page ID | `<pageId>` |
| Imported At | `<current ISO timestamp>` |
| Imported By | `import-brd skill` |

### Images Download Status

| **#** | **Local Path** | **Status** | **Original Source** |
|---|-----------|--------|----------------|
| 1 | `images/<filename>` | ✅ Downloaded / ❌ Failed | `<original URL>` |
```

#### Version snapshot → `v<N>.0-<DD-MM-YYYY>.md`

Create a versioned copy of the content using the Confluence page version number and the current date:

```
v<version>.0-<DD-MM-YYYY>.md
```

This preserves a point-in-time snapshot, matching the existing BRD convention. The snapshot contains content only — no Appendix or Sync Metadata.

#### Child pages → `<child-slug>.md`

Each child page becomes a separate markdown file in the same directory, named with a kebab-case slug derived from the child page title.

### 7. Update parent README (suggest only)

If a `README.md` exists in the parent target directory (e.g., `life-documents/brd/README.md`), **suggest** (do not auto-modify) adding the new module to the modules table:

```markdown
| <NN> | [<Module Name>](<NN>-<slug>/) | <file count> | <req count> | <description> |
```

Present the suggested line and let the user decide whether to add it.

### 8. Present summary

After writing all files, present a summary:

```
✅ Import complete!

📁 Output: life-documents/brd/<NN>-<slug>/
├── index.md              (XX,XXX bytes)
├── v<N>.0-<DD-MM-YYYY>.md (XX,XXX bytes)
├── <child-1>.md           (XX,XXX bytes)
├── <child-2>.md           (XX,XXX bytes)
└── images/
    ├── <image-1>.png      ✅ Downloaded
    └── <image-2>.png      ❌ Failed (manual download needed)

📊 Statistics:
- Pages imported: N
- Total content: XX,XXX lines
- Requirements found: N (INS-XX-LIFE-REQ-XX pattern)
- Images: N total (M downloaded, K failed)
- Confluence version: N
- Source: <URL>
```

## Quality Checklist

Before finalizing, verify:

- [ ] Every `index.md` has the **Page ID / Version / Last Updated / Source** frontmatter block
- [ ] Every `index.md` has an **Appendix** section with backlinks to the original wiki
- [ ] Every `index.md` has **Sync Metadata** with Cloud ID, Page ID, import timestamp
- [ ] Version snapshot filename matches **`v<N>.0-<DD-MM-YYYY>.md`** convention
- [ ] All image references are replaced with **local paths** (`images/<slug>.png`)
- [ ] Image downloads were **attempted** via `read_url_content`
- [ ] Failed image downloads are listed in the **Appendix** with original source URLs
- [ ] All replaced images have **`<!-- Source: ... -->`** traceability comments
- [ ] Child pages are correctly named with **kebab-case slugs**
- [ ] Content uses **`CONTEXT.md` vocabulary** (canonical terms, not "Avoid" terms)
- [ ] Features align with bounded contexts defined in `CONTEXT-MAP.md` (check root, `src/<microservice>/`, or `tests/<microservice>/`)
- [ ] Directory numbering **continues from the highest existing number** in the target directory
- [ ] User was shown the **page tree** before import (for multi-page imports)
- [ ] User was shown the **suggested README update** (if applicable)

## Anti-Patterns

| Anti-Pattern | Why It's Wrong | Do This Instead |
|:-------------|:---------------|:----------------|
| Hardcoding `cloudId` without checking | Different Confluence instances have different Cloud IDs | Default to `4556ed1b-6dee-47c7-8973-1f7b872300b6` but allow override |
| Using `contentFormat: "html"` | HTML is harder to work with and doesn't match BRD convention | Always use `contentFormat: "markdown"` |
| Importing without showing page tree | User may not want all child pages | Always present the tree and ask for confirmation |
| Leaving raw blob URLs in markdown | They will never render locally | Replace with `images/<slug>.png` local paths |
| Auto-modifying README.md | May break existing formatting or table alignment | Suggest the change, let the user decide |
| Recursing deeper than 3 levels | Confluence trees can be very deep | Cap at depth 3, inform user if truncated |
| Skipping image download attempt | User asked for images to be downloaded | Always attempt `read_url_content` first, fall back gracefully |
| Using page title verbatim as filename | Titles may contain special characters, spaces, Thai script | Convert to kebab-case ASCII slug |

## Configuration Reference

Default Confluence settings for this workspace (from `brd/README.md`):

| Setting | Value |
|---------|-------|
| Cloud ID | `4556ed1b-6dee-47c7-8973-1f7b872300b6` |
| Parent Page ID | `828604424` |
| Wiki Space | `IB` |
| Domain | `ntldigital.atlassian.net` |
