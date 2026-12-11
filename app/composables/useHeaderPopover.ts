export type HeaderPopover = 'menu' | 'lang' | 'settings'

/**
 * Open state of one of the header's popovers (phone menu, language menu, settings). They share
 * one slot, so opening one closes whichever other was open: never two at the same time.
 */
export function useHeaderPopover(id: HeaderPopover) {
  const current = useState<HeaderPopover | null>('header-popover', () => null)
  return computed({
    get: () => current.value === id,
    set: (open: boolean) => {
      if (open) current.value = id
      else if (current.value === id) current.value = null
    },
  })
}
