import type { Metadata } from 'next'
import OpenKorean from './OpenKorean'

// sakshisahil.com/ko: the link to send a Korean guest. Chat apps read this
// page's preview text; a person is taken straight on to the site in Korean.
const title = 'Sakshi & Dr. Sahil 결혼식에 초대합니다'
const description = '2027년 1월 · 인도 델리. 일정, 의상, 장소, 입국 안내를 한국어로 확인하세요.'

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: '/ko', type: 'website', locale: 'ko_KR', images: ['/opengraph-image'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/opengraph-image'] },
}

export default function KoreanEntry() {
  return <OpenKorean />
}
