import './globals.css'

export const metadata = {
  title: 'PulseMetrics — Product Analytics',
  description: 'Real-time product analytics dashboard',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}