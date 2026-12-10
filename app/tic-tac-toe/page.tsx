import { TicTacToeGame } from '@/components/games/TicTacToeGame';
import { ToolPage } from '@/components/shell/ToolPage';
import { getPlayTool } from '@/lib/registry';
import { playMetadata } from '@/lib/seo';

const tool = getPlayTool('tic-tac-toe');

export const metadata = playMetadata({
  title: tool.name,
  description: tool.description,
  path: `${tool.slug}/`,
});

export default function Page() {
  return (
    <ToolPage slug="tic-tac-toe">
      <TicTacToeGame />
    </ToolPage>
  );
}
