import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin | Art Emporium", template: "%s | Admin | Art Emporium" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
