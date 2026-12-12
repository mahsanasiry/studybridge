import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StudyBridge — Learn with confidence",
  description:
    "An accessible learning space that helps students understand difficult educational material.",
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
