import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './AgentMarkdown.module.css';

const urlTransform = (url: string) => (url.startsWith('panel://') ? url : defaultUrlTransform(url));

interface AgentMarkdownProps {
    markdown: string | undefined;
    onLinkClick?: (href: string, event: React.MouseEvent<HTMLElement>) => void;
}

function AgentMarkdown({ markdown = '', onLinkClick }: AgentMarkdownProps) {
    return (
        <ReactMarkdown
            children={markdown}
            remarkPlugins={[remarkGfm]}
            urlTransform={urlTransform}
            className={styles.markdown}
            components={
                onLinkClick
                    ? {
                          a: ({ href, children, ...rest }) => {
                              if (href && href.startsWith('panel://')) {
                                  return (
                                      <code className={styles.panelLink} onClick={(e) => onLinkClick(href || '', e)}>
                                          {children}
                                      </code>
                                  );
                              } else {
                                  return (
                                      <a {...rest} href={href} onClick={(e) => onLinkClick(href || '', e)}>
                                          {children}
                                      </a>
                                  );
                              }
                          },
                      }
                    : undefined
            }
        />
    );
}

export default AgentMarkdown;
