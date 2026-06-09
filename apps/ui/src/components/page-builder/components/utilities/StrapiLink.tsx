import type { Data } from "@repo/strapi-types"
import { DynamicIcon } from "lucide-react/dynamic"
import type React from "react"

import AppLink from "@/components/elementary/AppLink"
import { StrapiBasicImage } from "@/components/page-builder/components/utilities/StrapiBasicImage"
import { removeThisWhenYouNeedMe } from "@/lib/general-helpers"

export interface StrapiLinkProps {
  readonly component: Data.Component<"utilities.link"> | undefined | null
  readonly children?: React.ReactNode
  readonly className?: string
  readonly onClick?: () => void
}
const getStrapiLinkHref = (
  component?: Data.Component<"utilities.link"> | null
) => {
  // Add more when needed
  switch (component?.type) {
    case "external":
      return component.href
    case "page":
      return component.page?.fullPath ?? "#"
    case "anchor":
      return component.page?.fullPath
        ? `${component.page?.fullPath}#${component.anchor}`
        : `#${component.anchor}`

    default:
      return
  }
}

export function StrapiLink({
  component,
  children,
  className,
  onClick,
}: StrapiLinkProps) {
  removeThisWhenYouNeedMe("StrapiLink")

  if (component == null) {
    return null
  }

  const { newTab = false, label, decorations } = component ?? {}

  const {
    variant = "link",
    size = "default",
    leftIcon,
    rightIcon,
    leftImage,
    rightImage,
    disableAnimations = false,
  } = decorations ?? {}

  const linkHref = getStrapiLinkHref(component)

  if (!linkHref) {
    return children ?? label ?? null
  }

  return (
    <AppLink
      href={linkHref}
      openInNewTab={newTab ?? false}
      disableAnimations={disableAnimations ?? false}
      className={className}
      onClick={onClick}
      startAdornment={
        leftImage ? (
          <StrapiBasicImage
            component={leftImage}
            fill
            className="size-full object-contain"
          />
        ) : leftIcon ? (
          <DynamicIcon
            name={leftIcon as any}
            className="size-full"
            size="1em"
          />
        ) : undefined
      }
      endAdornment={
        rightImage ? (
          <StrapiBasicImage
            component={rightImage}
            fill
            className="size-full object-contain"
          />
        ) : rightIcon ? (
          <DynamicIcon name={rightIcon as any} className="size-full" />
        ) : undefined
      }
      variant={variant}
      size={size}
    >
      {children ?? label}
    </AppLink>
  )
}

StrapiLink.displayName = "StrapiLink"

export default StrapiLink
