import 'leaflet/dist/leaflet.css';
import './globals.css';
import { Poppins } from 'next/font/google';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata = {
  title: 'PowerGrid — Banaskantha Electricity Outage & Restoration Portal',
  description:
    'Electricity outage notices, planned maintenance schedules, and restoration tracking across Banaskantha District.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`h-full ${poppins.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(registrations) {
                  for (var registration of registrations) {
                    registration.unregister();
                  }
                });
              }
            `,
          }}
        />
      </head>
      <body className={`${poppins.className} min-h-full flex flex-col bg-[#fafafa] text-gray-900 antialiased`}>
        {children}
      </body>
    </html>
  );
}
