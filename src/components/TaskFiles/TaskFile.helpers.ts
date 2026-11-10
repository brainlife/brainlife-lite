export const getDownloadURLForFile = (taskId: string, filePathAndName: string | undefined, jwt: string) => {
    let url = `${import.meta.env.VITE_AMARETTI_API_URL}task/download/${taskId}/`;
    if (filePathAndName) url += `${filePathAndName}/`;
    url += `?at=${jwt}`;
    return url;
};
