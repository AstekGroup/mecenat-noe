import type { Modules } from "@strapi/strapi"

import basicImagePopulate from "./basic-image"

export default {
  populate: {
    leftImage: basicImagePopulate,
    rightImage: basicImagePopulate,
  },
} satisfies Modules.Documents.Params.Populate.NestedParams<"utilities.link-decorations">
