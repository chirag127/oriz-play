import { Breadcrumbs } from '@/components/shell/Breadcrumbs';
import { playMetadata } from '@/lib/seo';

export const metadata = playMetadata({
  title: 'Privacy',
  description:
    'How Oriz Play handles your data: games run on your device, AI features only after you allow them.',
  path: 'privacy',
});

export default function PrivacyPage() {
  return (
    <article className="oriz-reading min-w-0 max-w-3xl space-y-4">
      <Breadcrumbs
        items={[
          { label: 'Play', href: '/' },
          { label: 'Privacy', href: '/privacy/' },
        ]}
      />
      <h1 className="text-3xl font-bold">Privacy</h1>
      <p>
        Oriz Play is a static site. Every game, puzzle generator, computer opponent and hint runs in your
        browser. Scores, streaks and your own characters are saved in this browser only (localStorage). We
        have no server that receives them.
      </p>
      <h2 className="text-xl font-semibold">AI features</h2>
      <p>
        Only two tools use AI: the story opening helper on Story Dice and the AI Characters chat. They run
        only when you press a button and after you allow AI once on this device. What you type goes to the AI
        service chosen in your oriz.in Settings: a free keyless service, an on-device model, or your own key.
        Some keyless services may store or read prompts, so do not type private details. On Play, Google
        Gemini is always skipped, and AI screens never show ads.
      </p>
      <h2 className="text-xl font-semibold">Ads and analytics</h2>
      <p>
        Game pages without AI may show a labelled ad below the game when ads are switched on for the site. Ads
        and optional analytics load only after your consent choice. AI screens never show ads.
      </p>
      <h2 className="text-xl font-semibold">Clearing your data</h2>
      <p>
        Clear this site&apos;s data in your browser settings to remove saved scores, characters and chats.
      </p>
    </article>
  );
}
