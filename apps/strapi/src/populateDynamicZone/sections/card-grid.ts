import type { Modules } from "@strapi/strapi"

export default {
  populate: { cards: true },
} satisfies Modules.Documents.Params.Populate.NestedParams<"sections.card-grid">
