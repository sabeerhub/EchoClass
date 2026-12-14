import "@/styles/globals.css";
import "./globals.css";
export const metadata={
  title:"EchoClass — Listen. Answer. Master.",
  description:"Add your handout. EchoClass makes small podcast lessons in plain words, quiz, reteach of weak parts, and 100% mastery. Teacher that fits in your ear.",
  icons:{icon:"/logo-icon.svg",apple:"/logo-icon.svg"},
  openGraph:{title:"EchoClass — Listen. Answer. Master.",description:"Handout becomes Lesson 1, Lesson 2, Lesson 3. Listen, answer, master the weak part.",type:"website"},
};
export const viewport={themeColor:"#FF6B00"};
export default function RootLayout({children}){return(<html lang="en"><body>{children}</body></html>)}
