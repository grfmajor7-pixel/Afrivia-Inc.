import * as React from "react"

/**
 * Compatibility helper: Base UI uses a `render` prop where Radix/shadcn used `asChild`.
 * Converts `<X asChild><Child>…</Child></X>` into `render={<Child/>}` + children.
 */
export function resolveAsChild<P extends { children?: React.ReactNode }>(
  asChild: boolean | undefined,
  props: P
): P & { render?: React.ReactElement } {
  if (asChild && React.isValidElement(props.children)) {
    const child = props.children as React.ReactElement<{ children?: React.ReactNode }>
    return { ...props, render: child, children: child.props.children }
  }
  return props
}
