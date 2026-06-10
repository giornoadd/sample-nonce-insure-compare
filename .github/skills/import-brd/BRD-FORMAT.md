# BRD Format Template

Reference template for BRD (Business Requirements Document) output files. This template matches the established convention used in `life-documents/brd/`.

---

## index.md Structure

```markdown
# <Page Title — Thai or English as-is from Confluence>

> **Page ID**: <pageId>
> **Version**: <version number from Confluence>
> **Last Updated**: <ISO 8601 timestamp, e.g., 2025-12-12T09:33:41.554Z>
> **Source**: https://ntldigital.atlassian.net/wiki/spaces/<SPACE>/pages/<PAGE_ID>

---

# Version Control

| **Version No.** | **Modified Date** | **Modified By** | **Detail of changes** |
| --- | --- | --- | --- |
| 1.0 | <DD/MM/YYYY> | <author> | Initial Document |

# Requirement Overview

* <bullet list summarizing the scope of requirements in this module>

# Requirement Detail

| **Requirement No.** | **Requirement Details** |
| --- | --- |
| **INS-<NN>-LIFE-REQ-<NN>** | <requirement title> |
|   | _**As **_<actor>
_**I want **_<action>
_**So that**_ <benefit> |

## <Section Number>. <Section Title>

<requirement body content — preserve original formatting, indentation, tables>

## **Agreement และ Out of Scope**

<agreements and out of scope items for this requirement>

<!-- Repeat Requirement No. / Detail / Section / Agreement blocks for each requirement -->

---

## Appendix

| **#** | **Item** | **Reference** |
| --- | --- | --- |
| 1 | Original Wiki Page | [<page title>](https://ntldigital.atlassian.net/wiki/spaces/<SPACE>/pages/<PAGE_ID>) |
| 2 | Confluence Space | [<space key>](https://ntldigital.atlassian.net/wiki/spaces/<SPACE>) |
| 3 | Parent Page | [<parent title>](https://ntldigital.atlassian.net/wiki/spaces/<SPACE>/pages/<PARENT_ID>) |

### Sync Metadata

| **Field** | **Value** |
|-----------|-----------|
| Cloud ID | `4556ed1b-6dee-47c7-8973-1f7b872300b6` |
| Page ID | `<pageId>` |
| Version | `<version>` |
| Imported At | `<ISO 8601 timestamp of when the import was performed>` |
| Imported By | `import-brd skill` |

### Images Download Status

> Images are automatically downloaded via `read_url_content`. Failed downloads
> require manual retrieval from Confluence (open source link in browser while
> logged in, right-click → Save Image).

| **#** | **Local Path** | **Status** | **Original Source** |
|---|-----------|--------|----------------|
| 1 | `images/<descriptive-filename>.png` | ✅ Downloaded | `<original blob/media URL>` |
| 2 | `images/<descriptive-filename>.png` | ❌ Failed | `<original blob/media URL>` |

---

## Sign Off

| **Key Persons** | **Signature** | **Date** |
| --- | --- | --- |
| **<Name>**
<Role> |  |  |
```

---

## Versioned Snapshot Naming

Filename pattern: `v<VERSION>.0-<DD-MM-YYYY>.md`

Examples:
- `v1.0-18-08-2025.md`
- `v6.0-01-06-2026.md`

The version snapshot is an exact copy of the content at the time of import. It does NOT include the Appendix or Sync Metadata sections — those are only in `index.md`.

---

## Child Page Naming

Child pages are saved as separate files using kebab-case slugs:

| Confluence Title | Filename |
|-----------------|----------|
| `01.1 Import BMI` | `01.1-import-bmi.md` |
| `การ Import ข้อมูล Occupation` | `01.2-import-occupation.md` |
| `Agreement Log` | `agreement-log.md` |

Rules:
1. If the title starts with a number pattern (e.g., `01.1`), preserve it
2. Convert remaining text to kebab-case ASCII
3. For Thai titles, use a meaningful English slug derived from the content
4. Keep filenames under 50 characters

---

## Directory Structure

```
<NN>-<module-slug>/
├── index.md                    ← Latest consolidated content + Appendix
├── v<N>.0-<DD-MM-YYYY>.md      ← Version snapshot (content only, no Appendix)
├── images/                     ← Downloaded images (or placeholders for failed downloads)
│   ├── <descriptive-name>.png
│   └── ...
├── <child-slug-1>.md           ← Child page content
├── <child-slug-2>.md           ← Child page content
└── ...
```

---

## Content Conversion Rules

When converting Confluence markdown to BRD format:

1. **Preserve Thai text as-is** — do not translate or transliterate
2. **Preserve table formatting** — keep all markdown tables intact
3. **Preserve indentation** — Confluence uses `‌` (zero-width non-joiner) for indentation; keep the visual structure
4. **Download and replace image URLs** — attempt `read_url_content` for each image, replace URL with `images/<slug>.png`
5. **Keep requirement IDs** — `INS-XX-LIFE-REQ-XX` patterns must be preserved exactly
6. **Preserve `<custom>` tags** — these are Confluence smart links; convert to markdown links where possible
7. **Remove Confluence macros** — `<ac:structured-macro>`, `<ri:attachment>`, etc. — replace with markdown equivalents or clean text
