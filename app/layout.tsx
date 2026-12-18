import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const dmSans = localFont({
  src: '../public/brand/fonts/dm-sans-regular.ttf',
  variable: '--font-gq-dm-sans',
  weight: '400',
  display: 'swap',
});

const helios = localFont({
  src: '../public/brand/fonts/helios-extended.otf',
  variable: '--font-gq-helios',
  weight: '400',
  display: 'swap',
});

const editorsNote = localFont({
  src: '../public/brand/fonts/editors-note-regular.otf',
  variable: '--font-gq-editors-note',
  weight: '400',
  display: 'swap',
});

const editorsNoteLight = localFont({
  src: '../public/brand/fonts/editors-note-light.otf',
  variable: '--font-gq-editors-note-light',
  weight: '300',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'GQ Operations Hub',
  description: 'Development workspace for employee identity and access. Test data only.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const fontVariables = [dmSans.variable, helios.variable, editorsNote.variable, editorsNoteLight.variable].join(' ');

  return (
    <html lang="en">
      <body className={fontVariables}>{children}</body>
    </html>
  );
}
