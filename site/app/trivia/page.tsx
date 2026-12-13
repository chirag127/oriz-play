import { TriviaGame } from '@/components/games/TriviaGame';
import { ToolPage } from '@/components/shell/ToolPage';
import { getPlayTool } from '@/lib/registry';
import { playMetadata } from '@/lib/seo';

const tool = getPlayTool('trivia');

export const metadata = playMetadata({
  title: tool.name,
  description: tool.description,
  path: `${tool.slug}/`,
});

export default function Page() {
  return (
    <ToolPage slug="trivia">
      <TriviaGame />
    </ToolPage>
  );
}
