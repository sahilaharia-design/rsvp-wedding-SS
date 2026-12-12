import fs from 'fs'
import path from 'path'

export const alt = 'Sakshi & Dr. Sahil — Are you excited? · 20–22 January 2027 · Delhi'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/jpeg'

// The WhatsApp / social preview is a finished JPEG (public/og/share.jpg): small
// enough for chat apps to show, and not limited by the subset fonts.
export default function Image() {
  const jpg = fs.readFileSync(path.join(process.cwd(), 'public/og/share.jpg'))
  return new Response(new Uint8Array(jpg), { headers: { 'content-type': contentType } })
}
