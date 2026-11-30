export type PaletteItem =
    | { kind: 'ask'; key: string; label: string; prompt: string }
    | { kind: 'project'; key: string; label: string; to: string }
    | { kind: 'conversation'; key: string; label: string; to: string };

const PROJECTS_SHOWN = 5;
const CONVERSATIONS_SHOWN = 3;

/**
 * What the ⌘K box offers for a query: asking SKAI first, then the user's projects and SKAI conversations whose names
 * contain every word typed. Conversations are listed most recently updated first. With nothing typed, the most recent
 * conversations only.
 */
export function paletteItems(
    query: string,
    projects: { _id?: string; name?: string }[],
    conversations: { id: string; name?: string; updatedAt?: string }[]
): PaletteItem[] {
    const text = query.trim();
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = (name: string | undefined) => {
        const lower = (name ?? '').toLowerCase();
        return words.every((word) => lower.includes(word));
    };

    const ask: PaletteItem[] = text ? [{ kind: 'ask', key: 'ask', label: `Ask SKAI: “${text}”`, prompt: text }] : [];
    const projectItems: PaletteItem[] = text
        ? projects
              .filter((project) => project._id && matches(project.name))
              .slice(0, PROJECTS_SHOWN)
              .map((project) => ({
                  kind: 'project',
                  key: `project-${project._id}`,
                  label: project.name ?? '',
                  to: `/projects/${project._id}`,
              }))
        : [];
    const updated = (conversation: { updatedAt?: string }) => new Date(conversation.updatedAt ?? 0).valueOf();
    const conversationItems: PaletteItem[] = [...conversations]
        .sort((a, b) => updated(b) - updated(a))
        .filter((conversation) => !text || matches(conversation.name))
        .slice(0, CONVERSATIONS_SHOWN)
        .map((conversation) => ({
            kind: 'conversation',
            key: `conversation-${conversation.id}`,
            label: conversation.name || 'Untitled conversation',
            to: `/skai/${conversation.id}`,
        }));
    return [...ask, ...projectItems, ...conversationItems];
}
