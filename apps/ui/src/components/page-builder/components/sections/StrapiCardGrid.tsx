import "server-only"

import type { Data } from "@repo/strapi-types"
import { DynamicIcon } from "lucide-react/dynamic"

import CkEditorRenderer from "@/components/elementary/ck-editor"
import { Container } from "@/components/elementary/Container"
import type { PageBuilderComponentProps } from "@/types/general"

export function StrapiCardGrid({
  component,
}: PageBuilderComponentProps & {
  component: Data.Component<"sections.card-grid">
}) {
  return (
    <section>
      <Container className="flex flex-col justify-between gap-6 md:w-2/3 lg:flex-row">
        {component.cards?.map((c) => (
          <StrapiCard key={c.id} component={c} />
        ))}
      </Container>
    </section>
  )
}

function StrapiCard({
  component,
}: {
  readonly component: Data.Component<"shared.card">
}) {
  const { icon, content } = component

  return (
    <div className="flex flex-col items-center">
      <DynamicIcon name={icon as any} className="text-primary size-12" />
      <CkEditorRenderer htmlContent={content} />
    </div>
  )
}
