import * as React from 'react'

/**
 * Base UI triggers use a `render` prop instead of Radix's `asChild`. This adapter lets existing
 * `<Trigger asChild><Button/></Trigger>` call sites keep working.
 */
export function withAsChild<P extends { children?: React.ReactNode }>(props: P & { asChild?: boolean }) {
  const { asChild, children, ...rest } = props
  if (asChild && React.isValidElement(children)) {
    const el = children as React.ReactElement<{ children?: React.ReactNode }>
    return { ...rest, render: el, children: el.props.children } as unknown as P
  }
  return { ...rest, children } as unknown as P
}
