import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskPilot AI — AI employees for modern commerce",
  description:
    "Deploy reliable AI support employees grounded in your store knowledge, with human handoff when it matters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
