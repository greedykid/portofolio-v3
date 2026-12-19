import { PROJECT_ART } from './illustrations';

export default function Art({ id }: { id: string }) {
  return (
    <svg key={id} viewBox="0 0 300 379" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PROJECT_ART[id] ?? '' }} />
  );
}
