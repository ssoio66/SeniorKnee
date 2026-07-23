import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "무릎인공관절 수술비 지원 도우미",
  description:
    "노인 무릎인공관절 수술비 지원사업을 안내하는 RAG 챗봇 UI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[radial-gradient(circle_at_top_left,_rgba(174,240,218,0.45),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(255,218,212,0.4),_transparent_26%),linear-gradient(180deg,_#f8faf7_0%,_#f4f7f4_100%)] text-[#191c1b]">
        {children}
      </body>
    </html>
  );
}
