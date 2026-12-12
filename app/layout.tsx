import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";
import { getAuthUser } from "@/actions/actionsAuth";


export const metadata: Metadata = {
  title: "Census App",
  description: "Generated QA for testing purpose only.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const authUser = await getAuthUser();

  return (
    <html lang="en">
      <body className="font-sans">
        <div className="min-h-full">
          <Navbar authUser={authUser} />
          {children}
        </div>
      </body>
    </html>
  );
}
