export const getId = <T extends { _id?: string }>(obj: T | string | undefined) => {
    return typeof obj === 'string' ? obj : obj?._id;
};
