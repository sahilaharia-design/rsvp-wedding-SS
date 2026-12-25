'use client'

import { useEffect } from 'react'

export default function OpenKorean() {
  useEffect(() => { window.location.replace('/?lang=ko') }, [])

  return (
    <main lang="ko" className="min-h-screen flex items-center justify-center px-6 text-center">
      <a href="/?lang=ko" className="font-sans text-burgundy underline">한국어 사이트 열기</a>
    </main>
  )
}
