import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const STOP = new Set('the and for with that this from will have are was our should add use can not but into when been all new need user users decision page team'.split(' '));
const words = (s) => new Set((s.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((w) => !STOP.has(w)));
const adfText = (n) => !n ? '' : n.text || (n.content || []).map(adfText).join(' ');
const stripHtml = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;/g, ' ').replace(/\s+/g, ' ').trim();

async function json(res) {
  if (!res.ok) throw new Error(`Atlassian API ${res.status}: ${await res.text()}`);
  return res.json();
}

async function check(issueKey) {
  const issue = await json(await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description`));
  const ticket = { key: issueKey, summary: issue.fields.summary, description: adfText(issue.fields.description) };
  const ticketWords = words(`${ticket.summary} ${ticket.description}`);

  const found = await json(await api.asUser().requestConfluence(
    route`/wiki/rest/api/search?cql=${'label = "decision" and type = page order by lastmodified desc'}&limit=25`));

  const decisions = await Promise.all(found.results.map(async (r) => {
    const page = await json(await api.asUser().requestConfluence(
      route`/wiki/api/v2/pages/${r.content.id}?body-format=storage`));
    const text = stripHtml(page.body.storage.value);
    const pageWords = words(`${page.title} ${text}`);
    return {
      title: page.title,
      url: `${page._links.base}${page._links.webui}`,
      updated: (r.lastModified || '').slice(0, 10),
      text: text.slice(0, 1500),
      matched: [...ticketWords].filter((w) => pageWords.has(w)),
    };
  }));
  decisions.sort((a, b) => b.matched.length - a.matched.length);
  return { ticket, decisions };
}

const resolver = new Resolver();
resolver.define('check', async ({ context }) => {
  const { decisions } = await check(context.extension.issue.key);
  return {
    total: decisions.length,
    related: decisions.filter((d) => d.matched.length >= 2).slice(0, 5),
  };
});
export const handler = resolver.getDefinitions();

export const getDecisions = async ({ issueKey }) => check(issueKey);

export const postWarning = async ({ issueKey, warning }) => {
  await json(await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: warning }] }] },
    }),
  }));
  return { posted: true };
};
