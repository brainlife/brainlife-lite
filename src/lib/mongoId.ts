export const getId = <T extends { _id?: string }>(obj: T | string | undefined) => {
    return typeof obj === 'string' ? obj : obj?._id;
};

export const isMongoId = (id: string | undefined): boolean => !!id && /^[0-9a-f]{24}$/i.test(id);
