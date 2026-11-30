// App READMEs are written for GitHub, which renders a little HTML (centred titles, badge rows,
// collapsible sections) and resolves relative paths against the repository. Our Markdown renderer
// does neither, so convert those few constructs to plain Markdown before rendering.

interface IReadmeRepo {
    github: string;
    branch: string;
}

function attr(tag: string, name: string): string | undefined {
    return tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1];
}

function htmlImage(tag: string): string {
    return `![${attr(tag, 'alt') ?? ''}](${attr(tag, 'src') ?? ''})`;
}

function isRelative(url: string): boolean {
    return !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url);
}

// index of the "[" that opens the label ending just before `close` (labels may contain [ ] pairs)
function labelStart(text: string, close: number): number {
    let depth = 0;
    for (let i = close; i >= 0; i--) {
        if (text[i] === ']') depth++;
        else if (text[i] === '[' && --depth === 0) return i;
    }
    return -1;
}

function absolutize(text: string, repo: IReadmeRepo): string {
    const path = (url: string) => url.replace(/^\.\//, '').replace(/^\//, '');
    return text.replace(/\]\(([^)\s]+)\)/g, (whole: string, url: string, offset: number) => {
        if (!isRelative(url)) return whole;
        const start = labelStart(text, offset);
        const image = start > 0 && text[start - 1] === '!';
        const base = image
            ? `https://raw.githubusercontent.com/${repo.github}/${repo.branch}/`
            : `https://github.com/${repo.github}/blob/${repo.branch}/`;
        return `](${base}${path(url)})`;
    });
}

export function readmeToMarkdown(text: string, repo?: IReadmeRepo): string {
    let out = text
        .replace(/<!--[\s\S]*?-->\n?/g, '')
        .replace(/^\s*<\/?details[^>]*>\s*$\n?/gim, '')
        .replace(/<summary[^>]*>([\s\S]*?)<\/summary>/gi, '$1')
        .replace(/<(?:b|strong)>([\s\S]*?)<\/(?:b|strong)>/gi, '**$1**')
        .replace(/<sub>([\s\S]*?)<\/sub>/gi, '$1')
        .replace(
            /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi,
            (_, level: string, title: string) => `${'#'.repeat(Number(level))} ${title.trim()}`
        )
        .replace(
            /<a\s[^>]*>\s*(<img\s[^>]*>)\s*<\/a>/gi,
            (link: string, img: string) => `[${htmlImage(img)}](${attr(link, 'href') ?? ''})`
        )
        .replace(/<img\s[^>]*>/gi, (img: string) => htmlImage(img))
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/^\s*<\/?p[^>]*>\s*$\n?/gim, '\n');
    out = out
        .split('\n')
        .map((line) => (/^\s+(\[?!\[)/.test(line) ? line.trimStart() : line))
        .join('\n');
    if (repo) out = absolutize(out, repo);
    return out
        .replace(/\n{3,}/g, '\n\n')
        .replace(/^\n+/, '')
        .replace(/\n+$/, '\n');
}
