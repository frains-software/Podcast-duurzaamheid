// Loads the most recent PubMed records on Whipple's disease straight from the
// public NCBI E-utilities API. If that fails, the static link on the page remains.
(async () => {
  const list = document.querySelector('[data-pubmed-feed]');
  if (!list) return;
  const term = "\"Whipple Disease\"[MeSH Major Topic] OR \"Tropheryma whipplei\"[Title] OR \"Whipple's disease\"[Title] OR \"Whipple disease\"[Title]";
  const api = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
  try {
    const search = await fetch(`${api}esearch.fcgi?db=pubmed&retmode=json&sort=date&retmax=15&term=${encodeURIComponent(term)}`);
    const ids = (await search.json()).esearchresult.idlist;
    if (!ids.length) throw new Error('No results');
    const summary = await fetch(`${api}esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(',')}`);
    const records = (await summary.json()).result;
    list.textContent = '';
    for (const id of ids) {
      const record = records[id];
      if (!record) continue;
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
      link.rel = 'noopener';
      link.textContent = record.title;
      const meta = document.createElement('small');
      const authors = (record.authors || []).slice(0, 3).map((a) => a.name).join(', ');
      const more = (record.authors || []).length > 3 ? ' et al.' : '';
      meta.textContent = [authors + more, record.source, record.pubdate].filter(Boolean).join(' · ');
      item.append(link, meta);
      list.append(item);
    }
  } catch (error) {
    list.hidden = true;
    const fallback = document.querySelector('[data-pubmed-fallback]');
    if (fallback) fallback.hidden = false;
  }
})();
