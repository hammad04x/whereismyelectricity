import 'leaflet/dist/leaflet.css';
import './globals.css';

export const metadata = {
  title: 'PowerGrid — Electricity Outage & Restoration Platform',
  description:
    'Real-time information on electricity outages, scheduled maintenance, and transparent restoration updates across your area.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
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
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}

