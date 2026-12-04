import "./globals.css";

export const metadata = {
  title: "Nova AI — Your AI Assistant",
  description: "A beautiful AI chat workspace with streaming answers, chat history and personalization."
};

export const viewport = { themeColor: "#4f46e5" };

// Applies the saved theme before first paint to avoid a light/dark flash.
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem("nova_session")||"{}");var p=(s.user&&s.user.preferences)||{};var t=p.theme||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);if(p.accent)document.documentElement.dataset.accent=p.accent;}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="text-slate-900 dark:text-slate-100">{children}</body>
    </html>
  );
}
