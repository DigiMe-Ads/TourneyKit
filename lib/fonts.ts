import { Fredoka, Nunito, Space_Grotesk, Playfair_Display } from 'next/font/google'

// Fonts for the public tournament themes. preload is off because only one theme's
// fonts are ever referenced on a given page — the browser fetches the files the
// active theme actually uses.
const fredoka = Fredoka({ subsets: ['latin'], variable: '--font-fredoka', display: 'swap', preload: false })
const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito', display: 'swap', preload: false })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap', preload: false })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap', preload: false })

export const tournamentFontVariables = [
  fredoka.variable,
  nunito.variable,
  spaceGrotesk.variable,
  playfair.variable,
].join(' ')
