import { CheerioAPI, load as parseHTML } from 'cheerio';
import { Plugin } from '@/types/plugin';
import { fetchApi } from '@libs/fetch';
import { Filters } from '@libs/filterInputs';

class DavarScans implements Plugin.PluginBase {
  id = 'DavarScans';
  name = 'Davar Scans';
  icon = 'siteNotAvailable.png';
  site = 'https://www.davarscans.com/';
  version = '1.0.0';

  filters: Filters | undefined = undefined;

  private absoluteUrl(path?: string): string | undefined {
    if (!path) return undefined;

    try {
      return new URL(path, this.site).href;
    } catch {
      return path;
    }
  }

  parseNovelsList(cheerio: CheerioAPI): Plugin.NovelItem[] {
    return cheerio('article.series-card')
      .map((_, el) => {
        const card = cheerio(el);
        const link = card.find('a.card-cover-link').first();

        const path = link.attr('href')?.trim() || '';
        const name =
          card.find('h3 a').first().text().trim() ||
          link.attr('aria-label')?.replace(/^Open\s+/, '') ||
          link.find('strong').text().trim();

        const cover = this.absoluteUrl(
          card.find('.book-cover img').attr('src'),
        );

        return {
          name,
          path,
          cover,
        };
      })
      .get()
      .filter(novel => novel.name && novel.path);
  }

  async popularNovels(page: number): Promise<Plugin.NovelItem[]> {
    const url = new URL('novels/browse', this.site);

    url.searchParams.set('type', 'novel');

    if (page > 1) {
      url.searchParams.set('page', String(page));
    }

    const result = await fetchApi(url.href);
    const body = await result.text();

    return this.parseNovelsList(parseHTML(body));
  }

  async searchNovels(
    searchTerm: string,
    page: number,
  ): Promise<Plugin.NovelItem[]> {
    const url = new URL('novels/browse', this.site);

    url.searchParams.set('type', 'novel');
    url.searchParams.set('q', searchTerm);

    if (page > 1) {
      url.searchParams.set('page', String(page));
    }

    const result = await fetchApi(url.href);
    const body = await result.text();

    return this.parseNovelsList(parseHTML(body));
  }

  async parseNovel(novelPath: string): Promise<Plugin.SourceNovel> {
    const result = await fetchApi(this.absoluteUrl(novelPath)!);
    const body = await result.text();

    const cheerio = parseHTML(body);

    const novel: Plugin.SourceNovel = {
      path: novelPath,
      name: cheerio('h1').first().text().trim(),
      cover: this.absoluteUrl(cheerio('.detail-cover img').attr('src')),
      author: cheerio('.series-author').first().text().trim(),
      summary: cheerio('.series-synopsis').text().trim(),
      genres: cheerio('.series-genre-tags a')
        .map((_, el) => cheerio(el).text().trim())
        .get()
        .join(', '),
      chapters: [],
    };

    const statusTags = cheerio('.series-tags span')
      .map((_, el) => cheerio(el).text().trim())
      .get();

    if (statusTags.some(tag => /completado|completed|finished/i.test(tag))) {
      novel.status = 'Completed';
    } else if (statusTags.some(tag => /ongoing|en curso/i.test(tag))) {
      novel.status = 'Ongoing';
    }

    const chapters: Plugin.ChapterItem[] = [];

    let chapterPage = cheerio;
    const visitedPages = new Set<string>([this.absoluteUrl(novelPath)!]);

    let hasNextPage = true;
    while (hasNextPage) {
      chapterPage('.chapter-list a.chapter-row').each((_, el) => {
        const row = chapterPage(el);

        const path = row.attr('href')?.trim() || '';
        const name =
          row.find('.chapter-name strong').text().trim() || row.text().trim();

        const releaseTime = row.find('time').attr('datetime');
        const numberText = row.find('.chapter-number').text().trim();
        const chapterNumber = parseInt(numberText, 10);

        if (path && name) {
          chapters.push({
            name,
            path,
            ...(releaseTime ? { releaseTime } : {}),
            ...(Number.isFinite(chapterNumber) ? { chapterNumber } : {}),
          });
        }
      });

      const nextPath = chapterPage('a.chapter-page-next[rel="next"]').attr(
        'href',
      );

      if (!nextPath) {
        hasNextPage = false;
        break;
      }

      const nextUrl = this.absoluteUrl(nextPath)!;

      if (visitedPages.has(nextUrl)) break;

      visitedPages.add(nextUrl);

      const nextResult = await fetchApi(nextUrl);
      const nextBody = await nextResult.text();

      chapterPage = parseHTML(nextBody);
    }

    novel.chapters = chapters.reverse();

    return novel;
  }

  async parseChapter(chapterPath: string): Promise<string> {
    const result = await fetchApi(this.absoluteUrl(chapterPath)!);
    const body = await result.text();

    const cheerio = parseHTML(body);

    return cheerio('article.novel-sheet > p')
      .map((_, el) => cheerio(el).html()?.trim() || '')
      .get()
      .filter(Boolean)
      .join('<br><br>');
  }
}

export default new DavarScans();
