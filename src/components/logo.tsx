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
    <svg viewBox="45 -740 3409 795" className={className} fill="currentColor" {...a11y(title)}>
      <path d="M82 0Q71 0 63 -8Q55 -16 55 -27V-673Q55 -684 63 -692Q71 -700 82 -700H273Q284 -700 292 -692Q300 -684 300 -673V-475L413 -678Q418 -686 427.5 -693Q437 -700 453 -700H674Q683 -700 689.5 -693.5Q696 -687 696 -678Q696 -672 693 -667L513 -365L710 -33Q713 -29 713 -22Q713 -13 706.5 -6.5Q700 0 691 0H463Q443 0 433.5 -9.5Q424 -19 422 -23L300 -241V-27Q300 -16 292 -8Q284 0 273 0Z" />
      <path transform="translate(1055.6 -342.5) skewX(-6) scale(24.219) translate(-12 -16)" d={BOLT} />
      <path d="M1548.2 0Q1537.2 0 1529.2 -8Q1521.2 -16 1521.2 -27V-673Q1521.2 -684 1529.2 -692Q1537.2 -700 1548.2 -700H1748.2Q1759.2 -700 1767.2 -692Q1775.2 -684 1775.2 -673V-205H2052.2Q2063.2 -205 2071.2 -197Q2079.2 -189 2079.2 -178V-27Q2079.2 -16 2071.2 -8Q2063.2 0 2052.2 0ZM2084.2 0Q2075.2 0 2068.8 -6.5Q2062.2 -13 2062.2 -22Q2062.2 -26 2063.2 -29L2286.2 -667Q2289.2 -678 2300.2 -689Q2311.2 -700 2331.2 -700H2548.2Q2568.2 -700 2579.2 -689Q2590.2 -678 2593.2 -667L2816.2 -29Q2817.2 -26 2817.2 -22Q2817.2 -13 2810.8 -6.5Q2804.2 0 2795.2 0H2610.2Q2591.2 0 2582.8 -8.5Q2574.2 -17 2571.2 -25L2547.2 -91H2332.2L2308.2 -25Q2305.2 -17 2297.2 -8.5Q2289.2 0 2269.2 0ZM2383.2 -286H2496.2L2439.2 -472ZM3024.2 0Q3013.2 0 3005.2 -8Q2997.2 -16 2997.2 -27V-485H2831.2Q2820.2 -485 2812.2 -493Q2804.2 -501 2804.2 -512V-673Q2804.2 -684 2812.2 -692Q2820.2 -700 2831.2 -700H3417.2Q3428.2 -700 3436.2 -692Q3444.2 -684 3444.2 -673V-512Q3444.2 -501 3436.2 -493Q3428.2 -485 3417.2 -485H3251.2V-27Q3251.2 -16 3243.2 -8Q3235.2 0 3224.2 0Z" />
    </svg>
  );
}
