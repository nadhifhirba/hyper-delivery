type Props = { className?: string; title?: string };

const a11y = (title?: string) =>
  title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const, focusable: 'false' as const };

const BOLT = 'M15 0 1 18h8L6 32l17-21h-9z';

export function Mark({ className, title }: Props) {
  return (
    <svg viewBox="0 0 64 64" className={className} {...a11y(title)}>
      <rect width="64" height="64" fill="#ffe500" />
      <path transform="translate(32 32) skewX(-6) scale(1.5) translate(-12 -16)" d={BOLT} fill="#111111" />
    </svg>
  );
}

export function Bolt({ className, title }: Props) {
  return (
    <svg viewBox="0 0 26 32" className={className} fill="currentColor" {...a11y(title)}>
      <path transform="translate(13 16) skewX(-6) translate(-12 -16)" d={BOLT} />
    </svg>
  );
}

export function Wordmark({ className, title }: Props) {
  return (
    <svg viewBox="45 -740 3319 795" className={className} fill="currentColor" {...a11y(title)}>
      <path d="M82 0Q71 0 63 -8Q55 -16 55 -27V-673Q55 -684 63 -692Q71 -700 82 -700H273Q284 -700 292 -692Q300 -684 300 -673V-475L413 -678Q418 -686 427.5 -693Q437 -700 453 -700H674Q683 -700 689.5 -693.5Q696 -687 696 -678Q696 -672 693 -667L513 -365L710 -33Q713 -29 713 -22Q713 -13 706.5 -6.5Q700 0 691 0H463Q443 0 433.5 -9.5Q424 -19 422 -23L300 -241V-27Q300 -16 292 -8Q284 0 273 0Z" />
      <path transform="translate(1055.6 -342.5) skewX(-6) scale(24.219) translate(-12 -16)" d={BOLT} />
      <path transform="translate(-30 0)" d="M1488.2 0Q1477.2 0 1469.2 -8Q1461.2 -16 1461.2 -27V-673Q1461.2 -684 1469.2 -692Q1477.2 -700 1488.2 -700H1688.2Q1699.2 -700 1707.2 -692Q1715.2 -684 1715.2 -673V-205H1992.2Q2003.2 -205 2011.2 -197Q2019.2 -189 2019.2 -178V-27Q2019.2 -16 2011.2 -8Q2003.2 0 1992.2 0ZM2024.2 0Q2015.2 0 2008.8 -6.5Q2002.2 -13 2002.2 -22Q2002.2 -26 2003.2 -29L2226.2 -667Q2229.2 -678 2240.2 -689Q2251.2 -700 2271.2 -700H2488.2Q2508.2 -700 2519.2 -689Q2530.2 -678 2533.2 -667L2756.2 -29Q2757.2 -26 2757.2 -22Q2757.2 -13 2750.8 -6.5Q2744.2 0 2735.2 0H2550.2Q2531.2 0 2522.8 -8.5Q2514.2 -17 2511.2 -25L2487.2 -91H2272.2L2248.2 -25Q2245.2 -17 2237.2 -8.5Q2229.2 0 2209.2 0ZM2323.2 -286H2436.2L2379.2 -472ZM2964.2 0Q2953.2 0 2945.2 -8Q2937.2 -16 2937.2 -27V-485H2771.2Q2760.2 -485 2752.2 -493Q2744.2 -501 2744.2 -512V-673Q2744.2 -684 2752.2 -692Q2760.2 -700 2771.2 -700H3357.2Q3368.2 -700 3376.2 -692Q3384.2 -684 3384.2 -673V-512Q3384.2 -501 3376.2 -493Q3368.2 -485 3357.2 -485H3191.2V-27Q3191.2 -16 3183.2 -8Q3175.2 0 3164.2 0Z" />
    </svg>
  );
}
