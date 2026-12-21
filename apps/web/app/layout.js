import "./globals.css";

export const metadata = {
  title: "SmartBiz POS",
  description: "SmartBiz retail workspace",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
