import type { Metadata, Viewport } from "next";
import { El_Messiri, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

const elMessiri = El_Messiri({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ماكينة التحديات البرمجية",
  description:
    "مولّد تحديات مشاريع برمجية: مجال + نوع نظام + تحدي تقني — للتعلّم بالبناء",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4f1ec",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${elMessiri.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
