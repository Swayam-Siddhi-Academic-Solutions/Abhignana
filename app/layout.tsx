import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title:"Abhignana | Know More. Grow More.",
 description:"India-wide news and opportunities in government, agriculture, MSMEs, CSR, education, careers and technology. Discover developments that matter.",
 icons:{icon:"/abhignana-logo.png",shortcut:"/abhignana-logo.png"},
 openGraph:{title:"Abhignana — Know More. Grow More.",description:"India-wide curated news and opportunities.",images:["/abhignana-logo.png"]},
};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en"><body>{children}</body></html>}
