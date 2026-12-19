import { PROFILE, SITE } from '@/common/constant/data';
import { ogImage } from '@/common/libs/og';

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return ogImage({
    title: PROFILE.name,
    text: 'Bikin website dengan Laravel dan MySQL, dan betah mengurus PC, printer, sampai jaringan.',
    note: PROFILE.role,
  });
}
