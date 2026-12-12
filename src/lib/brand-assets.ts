export const BRAND_LOGO_ASSETS = [
  { name: 'Alugama', src: '/logofolio/alugama.webp' },
  { name: 'Aurea', src: '/logofolio/aurea.webp' },
  { name: 'EcoTours', src: '/logofolio/ecotours.webp' },
  { name: 'Electromecánica', src: '/logofolio/electromecanica.webp' },
  { name: 'Fundación', src: '/logofolio/fundacion.webp' },
  { name: 'Go Glass', src: '/logofolio/goglass.webp' },
  { name: 'HC Construcción', src: '/logofolio/hcconstruccion.webp' },
  { name: 'Innertly', src: '/logofolio/innertly.webp' },
  { name: 'ISH', src: '/logofolio/ish.webp' },
  { name: 'Las Luchas', src: '/logofolio/las-luchas.webp' },
  { name: 'Los Toros', src: '/logofolio/lostoros.webp' },
  { name: 'Nalu 1', src: '/logofolio/nalu1.webp' },
  { name: 'Nalu 2', src: '/logofolio/nalu2.webp' },
  { name: 'Página 5', src: '/logofolio/Página 5.webp' },
  { name: 'Página 11', src: '/logofolio/Página 11.webp' },
] as const;

const brandLogoSources = new Set(BRAND_LOGO_ASSETS.map((asset) => asset.src));

export function isBrandLogoAsset(value: string): boolean {
  return brandLogoSources.has(value);
}
