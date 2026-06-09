import type { Data } from "@repo/strapi-types"

import { StrapiCardGrid } from "@/components/page-builder/components/sections/StrapiCardGrid"

const data = {
  id: 1,
  __component: "sections.card-grid",
  cards: [
    {
      id: 1,
      icon: "bug",
      content: "<p>This is the first card</p>",
    },
    {
      id: 2,
      icon: "star",
      content: "<p>This is the second card</p>",
    },
  ],
} as unknown as Data.Component<"sections.card-grid">

export default function MockedStrapiCardGrid() {
  return <StrapiCardGrid component={data} />
}
