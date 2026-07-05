import "./globals.css";
import { AuthProvider } from "@/lib/AuthProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Bridal | Hyderabad's Trusted Bridal Makeup Platform",
  description: "Book premium, personalized bridal makeup artists in Hyderabad.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <Navbar />
          <main className="mx-auto min-h-[70vh] max-w-6xl px-6 py-10">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
