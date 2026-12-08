import { IChatSession, IChatSessionSummary, IMessage } from './contexts/AssistantContext.types';

type TRawMessage = Partial<Omit<IMessage, 'sentAt'>> & { sentAt?: unknown; sent_at?: unknown };
type TRawSessionSummary = Partial<Omit<IChatSessionSummary, 'createdAt' | 'updatedAt'>> & {
    createdAt?: unknown;
    created_at?: unknown;
    updatedAt?: unknown;
    updated_at?: unknown;
};
type TRawSession = TRawSessionSummary & { history?: TRawMessage[] };

// The API sends snake_case timestamps (created_at, updated_at, sent_at);
// normalize them to camelCase as soon as they enter the app.
export function normalizeMessage(raw: TRawMessage | null | undefined): IMessage {
    const { sent_at, ...rest } = raw ?? {};
    return { ...rest, sentAt: rest.sentAt ?? sent_at } as IMessage;
}

export function normalizeSessionSummary(raw: TRawSessionSummary | null | undefined): IChatSessionSummary {
    const { created_at, updated_at, ...rest } = raw ?? {};
    return {
        ...rest,
        createdAt: rest.createdAt ?? created_at,
        updatedAt: rest.updatedAt ?? updated_at,
    } as IChatSessionSummary;
}

export function normalizeSession(raw: TRawSession | null | undefined): IChatSession {
    const session = normalizeSessionSummary(raw) as TRawSession;
    if (Array.isArray(session.history)) {
        session.history = session.history.map(normalizeMessage);
    }
    return session as IChatSession;
}
