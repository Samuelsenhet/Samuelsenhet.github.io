import { marked } from 'marked';
import { postBody } from '@/content/writing';

const QUOTE = /<blockquote>[\s\S]*?<\/blockquote>\s*/;

/**
 * A post's text as HTML. The markdown file opens with the title and
 * standfirst, which the page renders itself, so everything above the first
 * rule is dropped. A table may be wider than the page, and scrolls on its own.
 */
export function postHtml(slug: string): string {
  const raw = postBody(slug);
  return (marked.parse(raw.slice(raw.indexOf('\n---\n') + 5), { gfm: true, async: false }) as string)
    .replaceAll('<table>', '<div class="wide" tabindex="0" role="region" aria-label="Table"><table>')
    .replaceAll('</table>', '</table></div>');
}

/** The text before and after its first quotation, where the played rule stands instead. */
export function aroundQuote(slug: string): [string, string] {
  const html = postHtml(slug);
  const quote = html.match(QUOTE);
  if (!quote) throw new Error(`content/writing/${slug}.md has no quotation for its rule to replace.`);
  return [html.slice(0, quote.index), html.slice(quote.index! + quote[0].length)];
}

/** Its first paragraphs, for the sheet on the list. The sheet is itself a link, so there are none inside. */
export const postOpening = (slug: string) =>
  (postHtml(slug).match(/<p>[\s\S]*?<\/p>/g) ?? []).slice(0, 4).join('').replace(/<\/?a\b[^>]*>/g, '');

export const month = (date: string) => new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date(date));
