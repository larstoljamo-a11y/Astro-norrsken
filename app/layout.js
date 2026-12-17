import "./globals.css";

export const metadata = {
  title: "Astro & Norrsken",
  description: "Live-prognos för norrsken, stjärnor och måne",
  manifest: "/manifest.json",
  themeColor: "#090d16",
};

export default function RootLayout({ children }) {
  return (
    <html lang="sv">
      <body className="bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
