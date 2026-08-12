import { describe, expect, it, vi } from 'vitest';
import { GroqCategorySuggester } from '../src/category-suggester.js';

describe('GroqCategorySuggester', () => {
  it('sends a protected JSON-mode classification request and returns a trimmed category', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: '{"category":" Travel "}' } }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    const suggester = new GroqCategorySuggester('secret-key', 'test-model', fetcher);

    await expect(suggester.suggest({ description: 'Flight to Denver', type: 'expense', categories: ['Food', 'Travel'] })).resolves.toBe('Travel');
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(options.headers.Authorization).toBe('Bearer secret-key');
    const body = JSON.parse(options.body);
    expect(body).toMatchObject({ model: 'test-model', response_format: { type: 'json_object' } });
    expect(body.messages[1].content).toContain('Flight to Denver');
  });

  it('rejects HTTP errors, missing output, malformed JSON, and invalid categories', async () => {
    const input = { description: 'Something', type: 'expense' as const, categories: [] };
    const suggestWith = (response: Response) => new GroqCategorySuggester('key', 'model', vi.fn().mockResolvedValue(response)).suggest(input);

    await expect(suggestWith(new Response('', { status: 429 }))).rejects.toThrow('status 429');
    await expect(suggestWith(new Response('{}', { status: 200 }))).rejects.toThrow('no category');
    await expect(suggestWith(new Response(JSON.stringify({ choices: [{ message: { content: 'nope' } }] }), { status: 200 }))).rejects.toThrow();
    await expect(suggestWith(new Response(JSON.stringify({ choices: [{ message: { content: '{"category":""}' } }] }), { status: 200 }))).rejects.toThrow('invalid category');
  });
});
