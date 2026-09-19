import { Montserrat, Barlow_Condensed, Archivo, Bebas_Neue, Unbounded } from 'next/font/google'

// Fonts for the public tournament themes. preload is off because only one theme's
// fonts are ever referenced on a given page — the browser fetches the files the
// active theme actually uses.
const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat', display: 'swap', preload: false })
const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
  preload: false,
})
// wdth axis lets the Noir theme stretch Archivo out to its extra-wide cut.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap', preload: false })
const bebas = Bebas_Neue({ subsets: ['latin'], weight: '400', variable: '--font-bebas', display: 'swap', preload: false })
const unbounded = Unbounded({ subsets: ['latin'], variable: '--font-unbounded', display: 'swap', preload: false })

export const tournamentFontVariables = [
  montserrat.variable,
  barlowCondensed.variable,
  archivo.variable,
  bebas.variable,
  unbounded.variable,
].join(' ')
