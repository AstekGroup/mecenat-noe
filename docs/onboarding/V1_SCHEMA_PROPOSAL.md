# V1 Strapi Schema Proposal

Noe Renaturons / Trame Pollinisateurs

Date: 2026-06-26

Status: proposal for review

## Executive Summary

This document proposes the first Noe-specific Strapi content model for the V1
projects/map experience:

- `api::map-project.map-project`
- `api::action-type.action-type`
- `api::actor-type.actor-type`

The goal is to replace the old Airtable-backed project map workflow with a
small, maintainable Strapi model that Noe editors can own. The proposal keeps V1
focused on published project markers/list entries and two priority filters:
type of action and type of actor.

This proposal is intentionally documentation-only:

- No schema changes in this PR.
- No Airtable import in this PR.
- No private data in Git.
- No committed `.env`, API token, database dump, Strapi transfer archive,
  upload, Airtable record, Miro screenshot, or private Noe/Astek content.

## Current State

The active repo is `mecenat-noe`, a Strapi v5 and Next.js monorepo. The current
Strapi codebase is still largely the Notum starter/template:

| Area             | Current state                                                               |
| ---------------- | --------------------------------------------------------------------------- |
| Strapi content   | `page`, `navbar`, `footer`, `redirect`, `subscriber`, `internal-job`        |
| Strapi utilities | `admin-panel-config` and `health` routes                                    |
| UI content fetch | `API_ENDPOINTS` maps only pages, navbar, footer, and subscribers            |
| Public proxy     | Allowlist covers pages, navbar, footer, auth/users, and subscriber creation |
| Noe map model    | No `map-project`, `action-type`, or `actor-type` content types exist yet    |
| Noe domain data  | No approved V1 project/map records are committed in this proposal           |

The reference repo, `mecenat-noe-trame`, is used only to understand the previous
Airtable/map workflow. It should remain read-only for this phase.

## PR Boundary

This proposal is a review artifact for Clement and Noe stakeholders. It should
be safe to review by reading the GitHub diff and comparing it with the reference
repo model.

In scope:

- propose V1 content types, relations, and field ownership
- map useful old Airtable/reference fields to candidate Strapi fields
- identify private and public data boundaries
- define approval questions before implementation
- define implementation verification steps for the next PR

Out of scope:

- changing Strapi schemas under `apps/strapi/src/api`
- generating Strapi types
- importing Airtable, CMS, Miro, or production data
- committing real records, media uploads, exports, dumps, or secrets
- implementing frontend project/map UI
- adding advanced environmental layers or a full scientific database

## Target Architecture

The V1 runtime target is Strapi-owned content consumed by the existing Next.js
API client/proxy pattern. Airtable remains a reference source for field
understanding, not a runtime dependency.

```mermaid
flowchart LR
  subgraph "Review inputs"
    ReferenceRepo["mecenat-noe-trame\nread-only code reference"]
    AirtableModel["Old Airtable field model\nlabels and mapping only"]
    Stakeholders["Clement + Justine/Noe\nschema approval"]
  end

  subgraph "Future V1 runtime"
    StrapiAdmin["Strapi Admin\neditor workflow"]
    StrapiAPI["Strapi v5 API\npublished content"]
    Postgres["PostgreSQL\napproved environment data"]
    NextAPI["Next.js API client\nAPI_ENDPOINTS + proxy allowlist"]
    PublicUI["Projects map/list UI\nfilters by action and actor"]
  end

  ReferenceRepo -. informs .-> Proposal["This schema proposal"]
  AirtableModel -. informs .-> Proposal
  Proposal --> Stakeholders
  Stakeholders -->|approved later| StrapiAdmin
  StrapiAdmin --> Postgres
  Postgres --> StrapiAPI
  StrapiAPI --> NextAPI
  NextAPI --> PublicUI
```

## Proposed Content Model

`action-type` and `actor-type` should be Strapi collection types, not hardcoded
enumerations. This gives Noe editors a stable taxonomy while keeping labels,
ordering, descriptions, and publication state manageable without code changes.

```mermaid
erDiagram
  ACTION_TYPE ||--o{ MAP_PROJECT : classifies
  ACTOR_TYPE ||--o{ MAP_PROJECT : describes_actor

  ACTION_TYPE {
    string label
    string slug
    text description
    string colorKey
    integer sortOrder
    boolean isActive
  }

  ACTOR_TYPE {
    string label
    string slug
    text description
    integer sortOrder
    boolean isActive
  }

  MAP_PROJECT {
    string title
    string slug
    text summary
    richtext description
    string actorName
    string city
    string postalCode
    string departmentCode
    string departmentName
    string region
    decimal latitude
    decimal longitude
    string locationPrecision
    boolean isOngoing
    string publicContactUrl
    string websiteUrl
  }
```

## Proposed Collection Types

| Strapi UID                     | Endpoint candidate | Purpose                                      | Draft/publish |
| ------------------------------ | ------------------ | -------------------------------------------- | ------------- |
| `api::map-project.map-project` | `/map-projects`    | Published project markers and list entries   | Yes           |
| `api::action-type.action-type` | `/action-types`    | V1 action taxonomy and project filter values | Yes           |
| `api::actor-type.actor-type`   | `/actor-types`     | V1 actor taxonomy and project filter values  | Yes           |

Implementation note for the later schema PR: after any approved schema change,
run `cd apps/strapi && pnpm generate:types` and commit schema files with the
generated type updates together.

## `map-project` Fields

| Field                | Strapi type candidate                 | Required | Public API    | Owner             | Notes                                                                     |
| -------------------- | ------------------------------------- | -------- | ------------- | ----------------- | ------------------------------------------------------------------------- |
| `title`              | string                                | Yes      | Yes           | Noe editor        | Public project name.                                                      |
| `slug`               | uid from `title`                      | Yes      | Yes           | Strapi/editor     | Stable URL/detail identifier if V1 needs project detail pages.            |
| `summary`            | text                                  | Yes      | Yes           | Noe editor        | Short list/card summary.                                                  |
| `description`        | richtext or text                      | No       | Yes           | Noe editor        | Longer public description.                                                |
| `actionType`         | many-to-one relation to `action-type` | Yes      | Yes           | Noe editor        | Primary V1 filter.                                                        |
| `actorType`          | many-to-one relation to `actor-type`  | Yes      | Yes           | Noe editor        | Primary V1 filter.                                                        |
| `actorName`          | string                                | Yes      | Yes           | Noe editor        | Public organization or project owner display name.                        |
| `city`               | string                                | Yes      | Yes           | Noe editor        | Public locality.                                                          |
| `postalCode`         | string                                | No       | Yes           | Noe editor        | Useful for display/search if validated.                                   |
| `departmentCode`     | string                                | Yes      | Yes           | Noe editor/import | Prefer code for stable grouping, for example `75`.                        |
| `departmentName`     | string                                | Yes      | Yes           | Noe editor/import | Public display label.                                                     |
| `region`             | string                                | Yes      | Yes           | Noe editor/import | Could become a taxonomy later; keep simple for V1.                        |
| `address`            | text                                  | No       | No by default | Editor-only       | Store only if approved; do not expose exact private addresses by default. |
| `latitude`           | decimal                               | Yes      | Yes           | Editor/import     | Required for visible map markers.                                         |
| `longitude`          | decimal                               | Yes      | Yes           | Editor/import     | Required for visible map markers.                                         |
| `locationPrecision`  | enumeration                           | Yes      | Yes           | Editor/import     | Candidate values: `exact`, `city`, `department`; helps privacy review.    |
| `isOngoing`          | boolean                               | No       | Yes           | Noe editor        | Maps the old "project in progress" idea if still useful.                  |
| `websiteUrl`         | string or custom URL validation       | No       | Yes           | Noe editor        | Prefer public organization/project links.                                 |
| `publicContactLabel` | string                                | No       | Yes           | Noe editor        | Optional label such as "Contact the project owner".                       |
| `publicContactUrl`   | string or custom URL validation       | No       | Yes           | Noe editor        | Safer V1 alternative to exposing personal emails or phone numbers.        |
| `image`              | media, single image                   | No       | Yes           | Noe editor        | Public-safe media only.                                                   |
| `sourceReference`    | string                                | No       | No            | Developer/import  | Optional internal reference for later migration reconciliation.           |
| `editorNotes`        | text                                  | No       | No            | Noe editor        | Internal notes; not for frontend rendering.                               |

Recommended V1 public query shape:

- return only published projects
- populate `actionType` and `actorType`
- include public display/location/filter fields
- exclude editor notes, exact address by default, source references, and any
  personal contact values

## `action-type` Fields

| Field         | Strapi type candidate | Required | Public API | Owner      | Notes                                                     |
| ------------- | --------------------- | -------- | ---------- | ---------- | --------------------------------------------------------- |
| `label`       | string                | Yes      | Yes        | Noe editor | Public filter label.                                      |
| `slug`        | uid from `label`      | Yes      | Yes        | Strapi     | Stable machine value and URL/filter key.                  |
| `description` | text                  | No       | Yes        | Noe editor | Optional helper text for editorial or UI explanations.    |
| `colorKey`    | string                | No       | Yes        | Developer  | Stable design token/key, not arbitrary CSS from editors.  |
| `sortOrder`   | integer               | No       | Yes        | Noe editor | Controls filter ordering.                                 |
| `isActive`    | boolean               | Yes      | Yes        | Noe editor | Allows hiding deprecated values without deleting history. |

Candidate values from the reference repo:

| Slug                        | Label candidate             | Source signal                         |
| --------------------------- | --------------------------- | ------------------------------------- |
| `pratiques-raisonnees`      | Pratiques raisonnees        | Old `ProjectType`                     |
| `renaturation-restauration` | Renaturation / Restauration | Old `ProjectType` and default mapping |
| `sensibilisation`           | Sensibilisation             | Old `ProjectType`                     |
| `formation`                 | Formation                   | Old `ProjectType`                     |
| `consultation`              | Consultation / Concertation | Old mapping groups both terms         |
| `suivis`                    | Suivis                      | Old `ProjectType`                     |

These labels require Noe validation before implementation. The old mapper was
tolerant of label variants, so the future import/migration workflow should map
legacy labels to approved slugs instead of preserving every source spelling.

## `actor-type` Fields

| Field         | Strapi type candidate | Required | Public API | Owner      | Notes                                                     |
| ------------- | --------------------- | -------- | ---------- | ---------- | --------------------------------------------------------- |
| `label`       | string                | Yes      | Yes        | Noe editor | Public filter label.                                      |
| `slug`        | uid from `label`      | Yes      | Yes        | Strapi     | Stable machine value and URL/filter key.                  |
| `description` | text                  | No       | Yes        | Noe editor | Optional explanatory text.                                |
| `sortOrder`   | integer               | No       | Yes        | Noe editor | Controls filter ordering.                                 |
| `isActive`    | boolean               | Yes      | Yes        | Noe editor | Allows hiding deprecated values without deleting history. |

Candidate values should come from Noe validation, not from code alone. The old
Airtable/reference field `Profil du porteur de projet` is useful input, but it
does not prove the approved V1 taxonomy.

## Public, Private, and Git Privacy Matrix

| Data class                         | Stored in Strapi?         | Public API?      | Committed to Git?                | Rule                                                              |
| ---------------------------------- | ------------------------- | ---------------- | -------------------------------- | ----------------------------------------------------------------- |
| Project title/summary/description  | Yes                       | Yes if published | No records                       | Public editorial content only.                                    |
| Action/actor taxonomy labels       | Yes                       | Yes if published | Public fixtures only if approved | Prefer editor-owned records.                                      |
| City/department/region             | Yes                       | Yes if published | No records                       | Safe public location level for V1.                                |
| Latitude/longitude                 | Yes                       | Yes if approved  | No records                       | Use `locationPrecision`; downgrade precision for sensitive sites. |
| Exact street address               | Optional                  | No by default    | No records                       | Editor-only unless Noe approves public exposure.                  |
| Personal email/phone               | Avoid for V1 public model | No by default    | Never                            | Prefer `publicContactUrl` or organization website.                |
| Internal source IDs/notes          | Optional                  | No               | Never                            | For reconciliation only, not frontend rendering.                  |
| Media uploads                      | Yes if public-safe        | Yes if approved  | No real uploads                  | Commit only public-safe test assets if explicitly needed.         |
| Airtable exports/records           | No for this PR            | No               | Never                            | No Airtable import in this PR.                                    |
| API tokens, `.env`, transfer files | Secret storage only       | No               | Never                            | Keep in ignored environment files or approved secret stores.      |

## Airtable and Reference Mapping Approach

The old reference flow was:

```mermaid
flowchart LR
  Airtable["Airtable table"]
  Nest["NestJS AirtableService"]
  Mapper["transformProjectRecord()"]
  Geo["BAN geocoding"]
  Cache["5 minute in-memory cache"]
  API["GET /api/projects"]
  React["React map/list UI"]

  Airtable --> Nest --> Mapper --> Geo --> Cache --> API --> React
```

For V1, Strapi should become the source of truth. The old field model should
only guide field selection and migration planning.

| Reference field or concept    | Proposed V1 Strapi field                     | Handling                                                         |
| ----------------------------- | -------------------------------------------- | ---------------------------------------------------------------- |
| `Nom du projet`               | `map-project.title`                          | Public, required.                                                |
| `Description`                 | `summary` and/or `description`               | Split into short card text and optional longer body.             |
| `Type d'action`               | `actionType` relation                        | Map legacy labels to approved `action-type.slug`.                |
| `Acteur porteur`              | `actorName`                                  | Public organization/project owner display name.                  |
| `Profil du porteur de projet` | `actorType` relation                         | Use as input for taxonomy review, not as final truth.            |
| `Adresse`                     | `address`                                    | Editor-only by default; may support geocoding if approved later. |
| `Code postal`                 | `postalCode`                                 | Public only if approved; useful for display/search.              |
| `Ville`                       | `city`                                       | Public.                                                          |
| `Region` / `Departement`      | `region`, `departmentName`, `departmentCode` | Public grouping/display fields.                                  |
| Geocoded latitude/longitude   | `latitude`, `longitude`                      | Store explicit coordinates; include precision/privacy review.    |
| `Email de contact`            | Not public in V1                             | Exclude unless Noe approves consent and display rules.           |
| `Telephone de contact`        | Not public in V1                             | Exclude unless Noe approves consent and display rules.           |
| `Site web`                    | `websiteUrl` or `publicContactUrl`           | Prefer public organization/project links.                        |
| `Projet en cours ?`           | `isOngoing`                                  | Optional if Noe still needs this status.                         |
| Type-specific detail fields   | Later fields or rich description             | Do not overfit V1 to every legacy subtype.                       |
| Airtable record ID            | `sourceReference`                            | Optional internal field for later migration reconciliation only. |

Field names above are copied from the reference code model, not from private
Airtable records.

## Import and Migration Non-Goals

This proposal does not approve or implement any data migration.

Do not do the following in this PR:

- import Airtable records into Strapi
- call Airtable APIs or use Airtable credentials
- commit Airtable exports, copied rows, screenshots, or private operational data
- create Strapi seed fixtures from real records
- implement a geocoding batch job
- implement custom serializers/controllers for privacy filtering
- implement the Next.js map/list UI
- copy advanced reference repo layers such as Natura 2000, corridors,
  administrative layers, clustering, or postal-code search into V1

If a later migration is approved, it should start with a small isolated dry run
against public-safe or authorized records, document excluded private fields, and
verify that no real data enters Git.

## Open Questions for Clement

| Topic             | Question                                                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Strapi shape      | Are `map-project`, `action-type`, and `actor-type` acceptable collection type names and UIDs?                                          |
| Taxonomies        | Should action/actor types be relations as proposed, or hardcoded enumerations?                                                         |
| Localization      | Which fields should use Strapi i18n? Candidate: public text fields localized, location/source fields shared.                           |
| Privacy filtering | Is Strapi role/permission configuration enough, or should implementation add custom controllers/serializers to exclude private fields? |
| Coordinates       | Should coordinates be editor-entered, imported, geocoded later, or all three with source tracking?                                     |
| Public endpoints  | Should future public endpoints be `/map-projects`, `/action-types`, and `/actor-types`?                                                |
| Frontend client   | Confirm later implementation must update `API_ENDPOINTS` and `ALLOWED_STRAPI_ENDPOINTS` for the new content types.                     |
| Generated types   | Confirm schema PR must include `apps/strapi` schema files and regenerated `packages/strapi-types` output together.                     |
| Detail pages      | Does V1 need project detail pages, or is a map/list card enough? This affects `slug` priority.                                         |
| Media             | Should project images use Strapi media in V1, or stay out until public image rights are confirmed?                                     |

## Open Questions for Justine and Noe

| Topic                | Question                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------ |
| V1 project fields    | Are the proposed public fields enough for the first projects/map release?                  |
| Action taxonomy      | Are the six reference action types still correct, and what should the public labels be?    |
| Actor taxonomy       | What are the approved V1 actor types and labels?                                           |
| Contact privacy      | Should any email or phone ever be public, or should V1 use only public URLs/contact forms? |
| Address privacy      | Can exact addresses be public, editor-only, or excluded entirely?                          |
| Coordinate precision | Should sensitive locations use city-level or department-level coordinates?                 |
| Project status       | Is `isOngoing` useful for visitors, editors, both, or neither?                             |
| Public examples      | Can Noe provide 3 to 5 public-safe representative records for validation?                  |
| Images               | Are there approved public image assets for project cards?                                  |
| Later scope          | Which legacy map filters or layers, if any, are mandatory after V1?                        |

## Verification Plan

For this docs-only proposal:

1. Confirm git safety before and after editing:
   `git status --short --branch` and `git remote -v`.
2. Confirm the reference repo remains read-only.
3. Confirm no files under `apps/strapi/src/api` or generated types changed.
4. Confirm no `.env`, `.env.local`, token, dump, transfer archive, upload, or
   private data file is tracked.
5. Run Markdown formatting/checking for this document.

For the later schema implementation PR, after explicit approval:

1. Add only the approved Strapi content types and relations.
2. Run `cd apps/strapi && pnpm generate:types`.
3. Update `apps/ui/src/lib/strapi-api/base.ts` endpoint mappings only if the UI
   will fetch the new content types.
4. Update `apps/ui/src/lib/strapi-api/request-auth.ts` allowlist only for
   required browser-side proxy access.
5. Start Strapi in an approved development environment and verify editors can
   create draft and published records.
6. Run the smallest meaningful checks, at minimum `pnpm typecheck` or the
   package-specific equivalent.
7. Re-check git status for secrets, private data, schema files, and generated
   types before any commit.

## Reviewer Checklist

- The proposal keeps V1 limited to project content and two filter taxonomies.
- The proposal makes Strapi the V1 source of truth.
- Airtable is reference-only and not imported.
- Public fields are separated from editor-only/private fields.
- Contact details and exact addresses require explicit Noe approval before
  public exposure.
- Implementation questions are clear enough to approve, reject, or revise
  before code changes.
