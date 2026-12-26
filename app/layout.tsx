import type { Metadata } from 'next'
import { Cormorant_Garamond, Inter, Allura } from 'next/font/google'
import Script from 'next/script'
import Providers from '@/components/Providers'
import GoogleAnalyticsPageview from '@/components/GoogleAnalyticsPageview'
import './globals.css'

const GA_MEASUREMENT_ID = 'G-7WGRCWNRZ6'

// Runs before first paint. Someone who has already told us whose guest they are
// goes from "/" to their own page. No arrival curtain for someone who has seen
// it this visit, or who followed a link to a particular section.
const SKIP_CURTAIN = "try{var s=localStorage.getItem('ss-side');if(location.pathname==='/'&&!location.hash&&(s==='bride'||s==='groom'))location.replace('/'+s+location.search);if(location.hash||sessionStorage.getItem('ss-curtain'))document.documentElement.classList.add('ss-seen')}catch(e){}"

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-inter',
  display: 'swap',
})

const allura = Allura({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-allura',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://sakshisahil.com'),
  title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
  description:
    'Sakshi & Dr. Sahil\'s wedding · Wed 20 – Fri 22 January 2027 · Pitampura, Delhi, India. Join us for four celebrations — see the story, what to wear, and how to plan your visit at sakshisahil.com',
  openGraph: {
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Wed 20 – Fri 22 January 2027 · Pitampura, Delhi · Four celebrations, one shared forever. sakshisahil.com',
    type: 'website',
    url: 'https://sakshisahil.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Wed 20 – Fri 22 January 2027 · Pitampura, Delhi, India — four celebrations, one shared forever.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} ${allura.variable}`} suppressHydrationWarning>
      <body className="bg-cream text-charcoal antialiased">
        <script dangerouslySetInnerHTML={{ __html: SKIP_CURTAIN }} />
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <GoogleAnalyticsPageview />
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
