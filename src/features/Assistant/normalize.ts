import { IChatSession, IChatSessionSummary, IMessage } from './contexts/AssistantContext.types';

// The API sends snake_case timestamps (created_at, updated_at, sent_at);
// normalize them to camelCase as soon as they enter the app.
export function normalizeMessage(raw: any): IMessage {
    const { sent_at, ...rest } = raw ?? {};
    return { ...rest, sentAt: rest.sentAt ?? sent_at };
}

export function normalizeSessionSummary(raw: any): IChatSessionSummary {
    const { created_at, updated_at, ...rest } = raw ?? {};
    return {
        ...rest,
        createdAt: rest.createdAt ?? created_at,
        updatedAt: rest.updatedAt ?? updated_at,
    };
}

export function normalizeSession(raw: any): IChatSession {
    const session = normalizeSessionSummary(raw) as any;
    if (Array.isArray(session.history)) {
        session.history = session.history.map(normalizeMessage);
    }
    return session;
}
