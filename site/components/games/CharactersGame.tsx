'use client';

import { AiConsentDialog, useAiConsent } from '@chirag127/oriz-ai-settings';
import type { AiClient } from '@chirag127/oriz-ai';
import { AiNotice, useChat } from '@chirag127/oriz-ai/react';
import { DownloadIcon, PlusIcon, SendIcon, Share2Icon, SquareIcon, Trash2Icon } from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { Button, Input, Label, NativeSelect, Textarea } from '@chirag127/oriz-ui';
import { CHARACTER_CHAT_FEATURE } from '@/lib/ai';
import {
  ACCENTS,
  buildCharacterSystemPrompt,
  type Character,
  chatFileSlug,
  decodeCharacter,
  emptyCharacter,
  encodeCharacter,
  exportChatMarkdown,
  GLYPHS,
  newCharacterId,
  STARTER_CHARACTERS,
  VOICES,
  validateCharacter,
} from '@/lib/games/persona';
import { usePlayStore } from '@/lib/store';
import { cn } from '@chirag127/oriz-ui/lib/utils';
import { GamePanel, Status } from './controls';
import { useAiPlay } from './useAiPlay';

function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function Editor({
  initial,
  onSave,
  onCancel,
}: {
  readonly initial: Character;
  readonly onSave: (c: Character) => void;
  readonly onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Character>(initial);
  const [traits, setTraits] = useState(initial.traits.join(', '));
  const [errors, setErrors] = useState<string[]>([]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Character = {
      ...draft,
      traits: traits
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    const problems = validateCharacter(next);
    setErrors(problems);
    if (problems.length === 0) onSave(next);
  };

  const field = (key: 'name' | 'tagline' | 'greeting' | 'scenario') => ({
    value: draft[key],
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: e.target.value })),
  });

  return (
    <form onSubmit={submit} className="space-y-3" aria-label="Character editor">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="c-name">Name</Label>
          <Input id="c-name" maxLength={60} {...field('name')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="c-voice">Voice</Label>
          <NativeSelect
            id="c-voice"
            className="w-full"
            value={draft.voice}
            onChange={(e) => setDraft((d) => ({ ...d, voice: e.target.value }))}
          >
            {VOICES.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </NativeSelect>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-tagline">One-line concept</Label>
        <Input id="c-tagline" maxLength={160} {...field('tagline')} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-traits">Traits (comma separated)</Label>
        <Input id="c-traits" value={traits} onChange={(e) => setTraits(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-scenario">Scene</Label>
        <Textarea id="c-scenario" rows={2} maxLength={400} {...field('scenario')} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-greeting">First message</Label>
        <Textarea id="c-greeting" rows={2} maxLength={400} {...field('greeting')} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <fieldset className="flex gap-1.5">
          <legend className="sr-only">Colour</legend>
          {ACCENTS.map((a) => (
            <button
              key={a}
              type="button"
              aria-label={`Colour ${a}`}
              aria-pressed={draft.accent === a}
              onClick={() => setDraft((d) => ({ ...d, accent: a }))}
              className={cn(
                'size-7 rounded-full border-2',
                draft.accent === a ? 'border-foreground' : 'border-transparent',
              )}
              style={{ background: a }}
            />
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap gap-1">
          <legend className="sr-only">Icon</legend>
          {GLYPHS.map((g) => (
            <button
              key={g}
              type="button"
              aria-label={`Icon ${g}`}
              aria-pressed={draft.glyph === g}
              onClick={() => setDraft((d) => ({ ...d, glyph: g }))}
              className={cn(
                'size-8 rounded-md border text-lg',
                draft.glyph === g && 'border-foreground bg-muted',
              )}
            >
              {g}
            </button>
          ))}
        </fieldset>
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="list-disc pl-5 text-sm text-destructive">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Button type="submit">Save character</Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Chat({ character, client }: { readonly character: Character; readonly client: AiClient }) {
  const { messages, send, stop, busy, error, setMessages } = useChat(client);
  const consent = useAiConsent();
  const [asking, setAsking] = useState(false);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    setMessages([
      { role: 'system', content: buildCharacterSystemPrompt(character) },
      ...(character.greeting ? [{ role: 'assistant' as const, content: character.greeting }] : []),
    ]);
  }, [character, setMessages]);

  const visible = messages.filter((m) => m.role === 'user' || m.role === 'assistant');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    if (consent.granted) void send(text);
    else {
      setPending(text);
      setAsking(true);
    }
  };

  const exportChat = () => {
    const md = exportChatMarkdown(
      character,
      visible.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: typeof m.content === 'string' ? m.content : '',
        ts: Date.now(),
      })),
    );
    download(`${chatFileSlug(character.name)}.md`, md);
  };

  return (
    <div className="space-y-3">
      <ol
        className="max-h-[28rem] space-y-3 overflow-y-auto rounded-lg border bg-muted/30 p-3"
        aria-label="Chat messages"
      >
        {visible.map((m, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: append-only chat log
            key={i}
            className={cn(
              'max-w-[85%] rounded-lg px-3 py-2 whitespace-pre-wrap',
              m.role === 'user' ? 'ml-auto bg-primary text-primary-foreground' : 'bg-background',
            )}
          >
            <span className="sr-only">{m.role === 'user' ? 'You: ' : `${character.name}: `}</span>
            {typeof m.content === 'string' && m.content ? m.content : busy ? '…' : ''}
          </li>
        ))}
      </ol>
      {error && <Status className="text-destructive">AI error: {error.message}</Status>}
      <form onSubmit={submit} className="flex gap-2">
        <Label htmlFor="chat-input" className="sr-only">
          Message {character.name}
        </Label>
        <Input
          id="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Say something to ${character.name}`}
          autoComplete="off"
          maxLength={1000}
        />
        {busy ? (
          <Button type="button" variant="outline" onClick={stop} aria-label="Stop reply">
            <SquareIcon aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" aria-label="Send message" disabled={!input.trim()}>
            <SendIcon aria-hidden="true" />
          </Button>
        )}
      </form>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={exportChat} disabled={visible.length === 0}>
          <DownloadIcon aria-hidden="true" />
          Export chat (.md)
        </Button>
      </div>
      <AiNotice />
      <AiConsentDialog
        open={asking}
        onAccept={() => {
          consent.accept();
          setAsking(false);
          if (pending) void send(pending);
          setPending(null);
        }}
        onDecline={() => {
          consent.decline();
          setAsking(false);
          setPending(null);
        }}
      />
    </div>
  );
}

export function CharactersGame() {
  const custom = usePlayStore((s) => s.customCharacters);
  const saveCharacter = usePlayStore((s) => s.saveCharacter);
  const deleteCharacter = usePlayStore((s) => s.deleteCharacter);
  const [shared, setShared] = useState<Character | null>(null);
  const [activeId, setActiveId] = useState<string>(STARTER_CHARACTERS[0]?.id ?? '');
  const [editing, setEditing] = useState<Character | null>(null);
  const [message, setMessage] = useState('');
  const client = useAiPlay(CHARACTER_CHAT_FEATURE);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('c');
    const decoded = token ? decodeCharacter(token) : null;
    if (decoded) {
      setShared(decoded);
      setActiveId(decoded.id);
      setMessage(`Loaded shared character ${decoded.name}. Save it to keep it.`);
    }
  }, []);

  const all = useMemo(
    () => [
      ...(shared && !custom.some((c) => c.id === shared.id) ? [shared] : []),
      ...custom,
      ...STARTER_CHARACTERS,
    ],
    [custom, shared],
  );
  const active = all.find((c) => c.id === activeId) ?? all[0];
  const isCustom = active ? custom.some((c) => c.id === active.id) : false;

  const share = async () => {
    if (!active) return;
    const url = `${window.location.origin}${window.location.pathname}?c=${encodeCharacter(active)}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Character link copied.');
    } catch {
      setMessage(`Character link: ${url}`);
    }
  };

  return (
    <div className="space-y-6">
      <GamePanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Characters</h2>
          <Button type="button" size="sm" onClick={() => setEditing(emptyCharacter())}>
            <PlusIcon aria-hidden="true" />
            New character
          </Button>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {all.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  setActiveId(c.id);
                  setEditing(null);
                }}
                aria-pressed={active?.id === c.id}
                className={cn(
                  'flex w-full items-start gap-3 rounded-lg border-2 p-3 text-left transition-colors hover:bg-muted',
                  active?.id === c.id ? 'border-foreground' : 'border-border',
                )}
                style={{ borderLeftColor: c.accent, borderLeftWidth: 6 }}
              >
                <span className="text-2xl" aria-hidden="true">
                  {c.glyph}
                </span>
                <span>
                  <span className="block font-medium">{c.name}</span>
                  <span className="block text-sm text-muted-foreground">{c.tagline}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {message && <Status>{message}</Status>}
      </GamePanel>

      {editing ? (
        <GamePanel>
          <Editor
            initial={editing}
            onCancel={() => setEditing(null)}
            onSave={(c) => {
              saveCharacter(c);
              setActiveId(c.id);
              setEditing(null);
              setMessage(`Saved ${c.name} on this device.`);
            }}
          />
        </GamePanel>
      ) : active ? (
        <GamePanel className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">
              <span aria-hidden="true">{active.glyph} </span>Chat with {active.name}
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={share}>
                <Share2Icon aria-hidden="true" />
                Share card
              </Button>
              <Button type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setEditing(
                    isCustom ? { ...active } : { ...active, id: newCharacterId(), createdAt: Date.now() },
                  )
                }
              >
                {isCustom ? 'Edit' : 'Copy and edit'}
              </Button>
              {shared?.id === active.id && !isCustom && (
                <Button type="button" size="sm" onClick={() => saveCharacter(active)}>
                  Save
                </Button>
              )}
              {isCustom && (
                <Button type="button" variant="destructive" size="sm" onClick={() => deleteCharacter(active.id)}>
                  <Trash2Icon aria-hidden="true" />
                  Delete
                </Button>
              )}
            </div>
          </div>
          {client ? (
            <Chat key={active.id} character={active} client={client} />
          ) : (
            <p className="text-sm text-muted-foreground">Loading chat…</p>
          )}
        </GamePanel>
      ) : null}
    </div>
  );
}
