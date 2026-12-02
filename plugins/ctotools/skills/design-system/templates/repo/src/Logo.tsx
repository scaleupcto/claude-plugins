import type { AnchorHTMLAttributes } from 'react';
import { LOGO_ART } from './logo-art';

export interface LogoProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Height in px; the width follows the artwork. Default 32. */
  size?: number;
  /** Show the mark without the wordmark. */
  markOnly?: boolean;
  /** Makes the logo a link, usually to the home page. */
  href?: string;
}

type Art = { readonly viewBox: string; readonly width: number; readonly height: number; readonly body: string };

function Artwork({ art, height, variant }: { art: Art; height: number; variant: 'light' | 'reverse' }) {
  const width = Math.round(((art.width * height) / art.height) * 10) / 10;
  return (
    <svg
      className={`${LOGO_ART.prefix}-logo__${variant}`}
      viewBox={art.viewBox}
      width={width}
      height={height}
      aria-hidden="true"
      focusable="false"
      // The brand's own logo files, from project/assets/Logos: static markup, never user input.
      dangerouslySetInnerHTML={{ __html: art.body }}
    />
  );
}

/**
 * The brand's logo: the lockup, or the mark alone. It draws both the light and the reverse
 * artwork, and the theme (css/theme.css) shows the one for the surface: the reverse version in
 * the dark theme and inside `.fd-reverse` (fifth day's `Surface tone="reverse"`).
 */
export function Logo({ size = 32, markOnly = false, className, style, href, ...rest }: LogoProps) {
  const Tag = href ? 'a' : 'span';
  return (
    <Tag
      href={href}
      aria-label={LOGO_ART.name}
      role={href ? undefined : 'img'}
      className={[`${LOGO_ART.prefix}-logo`, className].filter(Boolean).join(' ')}
      style={{ display: 'inline-flex', lineHeight: 0, ...style }}
      {...(rest as AnchorHTMLAttributes<HTMLElement>)}
    >
      <Artwork art={markOnly ? LOGO_ART.mark : LOGO_ART.lockup} height={size} variant="light" />
      <Artwork art={markOnly ? LOGO_ART.markReverse : LOGO_ART.lockupReverse} height={size} variant="reverse" />
    </Tag>
  );
}
