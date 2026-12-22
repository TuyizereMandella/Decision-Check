import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const STOP = new Set('the and for with that this from will have are was our should add use can not but into when been all new need user users decision page team'.split(' '));
const words = (s) => new Set((s.toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((w) => !STOP.has(w)));
const adfText = (n) => !n ? '' : n.text || (n.content || []).map(adfText).join(' ');
const stripHtml = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;/g, ' ').replace(/\s+/g, ' ').trim();

class ApiError extends Error {
  constructor(product, status, body) {
    super(`${product} API ${status}: ${body.slice(0, 300)}`);
    this.product = product;
    this.status = status;
  }
}

const reader = (product) => async (res) => {
  if (!res.ok) throw new ApiError(product, res.status, await res.text());
  return res.json();
};
const jira = reader('Jira');
const confluence = reader('Confluence');

// Turns any failure into one sentence a person can act on.
export function friendly(e) {
  if (e instanceof ApiError) {
    if (e.status === 401 || e.status === 403) {
      return e.product === 'Confluence'
        ? 'You do not have access to Confluence on this site, or Decision Check is not installed there. Ask an admin to install it on Confluence.'
        : 'You do not have permission to read or comment on this ticket.';
    }
    if (e.status === 404) {
      return e.product === 'Confluence'
        ? 'Confluence was not found on this site. Decision Check needs Confluence to read decisions.'
        : 'This ticket was not found. Check the issue key.';
    }
    if (e.status === 429) return 'Atlassian is rate limiting requests. Wait a minute and try again.';
    return `${e.product} returned an error (${e.status}). Try again in a moment.`;
  }
  return 'Something went wrong while checking decisions. Try again in a moment.';
}

async function check(issueKey) {
  const issue = await jira(await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description`));
  const ticket = { key: issueKey, summary: issue.fields.summary, description: adfText(issue.fields.description) };
  const ticketWords = words(`${ticket.summary} ${ticket.description}`);

  const found = await confluence(await api.asUser().requestConfluence(
    route`/wiki/rest/api/search?cql=${'label = "decision" and type = page order by lastmodified desc'}&limit=25`));

  // One unreadable page (deleted, restricted) should not hide the others.
  const settled = await Promise.allSettled(found.results.map(async (r) => {
    const page = await confluence(await api.asUser().requestConfluence(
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
  const decisions = settled.filter((s) => s.status === 'fulfilled').map((s) => s.value);
  const skipped = settled.length - decisions.length;
  if (skipped) console.warn(`Skipped ${skipped} decision page(s) that could not be read`);
  decisions.sort((a, b) => b.matched.length - a.matched.length);
  return { ticket, decisions, skipped };
}

const resolver = new Resolver();
resolver.define('check', async ({ context }) => {
  try {
    const { decisions, skipped } = await check(context.extension.issue.key);
    return {
      total: decisions.length,
      skipped,
      related: decisions.filter((d) => d.matched.length >= 2).slice(0, 5),
    };
  } catch (e) {
    console.error(e);
    return { error: friendly(e) };
  }
});
export const handler = resolver.getDefinitions();

// Rovo actions return an error message instead of throwing, so the agent can tell the user what happened.
const issueKeyOf = (payload) => payload.issueKey || payload.context?.jira?.issueKey;

export const getDecisions = async (payload) => {
  const issueKey = issueKeyOf(payload);
  if (!issueKey) return { error: 'No issue key given. Ask the user which ticket to check.' };
  try {
    return await check(issueKey);
  } catch (e) {
    console.error(e);
    return { error: friendly(e) };
  }
};

// Plain text to ADF, with URLs made clickable so the decision page link works in the comment.
function toAdf(text) {
  const content = text.split(/(https?:\/\/[^\s)]+)/g).filter(Boolean).map((part) => (
    /^https?:\/\//.test(part)
      ? { type: 'text', text: part, marks: [{ type: 'link', attrs: { href: part } }] }
      : { type: 'text', text: part }
  ));
  return { type: 'doc', version: 1, content: [{ type: 'paragraph', content }] };
}

export const postWarning = async (payload) => {
  const issueKey = issueKeyOf(payload);
  const warning = (payload.warning || '').trim();
  if (!issueKey || !warning) return { posted: false, error: 'Both an issue key and the warning text are needed.' };
  try {
    await jira(await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ body: toAdf(`Decision Check: ${warning}`) }),
    }));
    return { posted: true };
  } catch (e) {
    console.error(e);
    return { posted: false, error: friendly(e) };
  }
};
