'use client'

import { useEffect, useState } from 'react'

// True while a text field has focus, which on a phone means the keyboard is
// up. Fixed bars step aside then, so they never sit on top of the field.
const FIELD = 'textarea, select, input:not([type=radio]):not([type=checkbox]):not([type=file]):not([type=button]):not([type=submit])'

export function useTyping() {
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const isField = (el: Element | null) => !!el?.matches(FIELD)
    const onFocus = () => {
      clearTimeout(timer)
      // Waits a beat so moving from one field to the next does not flash.
      timer = setTimeout(() => setTyping(isField(document.activeElement)), 120)
    }
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onFocus)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onFocus)
    }
  }, [])

  return typing
}
