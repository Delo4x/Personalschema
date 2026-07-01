import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "PersonalSchema — Restaurang",
  description: "Schemahantering för restaurangpersonal",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sv">
      <body className="min-h-screen bg-[#0a0e1a] text-slate-200 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1a2235",
              color: "#e2e8f0",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "12px",
            },
            success: {
              iconTheme: { primary: "#22c55e", secondary: "#1a2235" },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#1a2235" },
            },
          }}
        />
      </body>
    </html>
  );
}
