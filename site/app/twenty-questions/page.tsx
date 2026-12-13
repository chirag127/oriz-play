import { TwentyQuestionsGame } from '@/components/games/TwentyQuestionsGame';
import { ToolPage } from '@/components/shell/ToolPage';
import { getPlayTool } from '@/lib/registry';
import { playMetadata } from '@/lib/seo';

const tool = getPlayTool('twenty-questions');

export const metadata = playMetadata({
  title: tool.name,
  description: tool.description,
  path: `${tool.slug}/`,
});

export default function Page() {
  return (
    <ToolPage slug="twenty-questions">
      <TwentyQuestionsGame />
    </ToolPage>
  );
}
