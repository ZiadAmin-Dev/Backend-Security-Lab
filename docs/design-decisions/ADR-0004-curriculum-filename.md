# ADR-0004: Curriculum filename discrepancy

**Status:** Open decision — needs repository owner approval
**Date:** 2026-12-13

## Context

The task brief instructs the reader to open `docs/roadmap/curriculum.md`, and the curriculum's own Section 10 shows that path in the intended repository structure. The only file present is `docs/roadmap/Backend-Security-Lab-Curriculum.md`. No `curriculum.md` exists. Renaming or duplicating the curriculum would affect every link in the repository and could be seen as changing the source of truth.

## Decision (current, provisional)

Leave the curriculum file unchanged at `docs/roadmap/Backend-Security-Lab-Curriculum.md`. All links created during initialization use that real filename. No duplicate or redirect file is created, because duplicated documentation causes drift.

## Consequences

All current links work, and the curriculum content is untouched as required by the quality review rules. The mismatch with the task brief and Section 10 remains visible and must be resolved deliberately.

## Options for the owner

1. **Keep the current name** and update the task brief and Section 10 text to match it. This preserves history and avoids a rename.
2. **Rename the file to `curriculum.md`** and update every link. This matches the task brief and Section 10 but changes many paths. Content should remain identical.
3. **Create a short pointer file** at `docs/roadmap/curriculum.md` that links to the real file. This fixes path expectations but introduces a second document that can drift.

Recommendation: option 2 if a single canonical path is preferred, otherwise option 1. Do not silently pick one.

## Consequences of delay

Until this is decided, external references may point to a path that does not exist. Internal links in this repository are correct because they use the actual filename.
