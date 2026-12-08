// The app's fonts. Change a font here; theme.css maps these to Tailwind's
// font-sans (body), font-display (headings) and font-mono classes.
// DealReady prototype: Roboto for text, Inter for headings.
import { Geist_Mono, Inter, Roboto } from "next/font/google";

const body = Roboto({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "700"] });
const heading = Inter({ variable: "--font-heading", subsets: ["latin"] });
const code = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });

export const fontVariables = `${body.variable} ${heading.variable} ${code.variable}`;
