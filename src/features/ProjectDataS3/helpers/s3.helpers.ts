export const getFileExtension = (filename: string) => {
    if (!filename || typeof filename !== 'string') return '';
    const lastDotIndex = filename.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === filename.length - 1) return '';
    return filename.substring(lastDotIndex + 1).toLowerCase();
};

export const getFilenameFromContentDisposition = (cd: string | null): string | null => {
    if (!cd || typeof cd !== 'string') return null;
    // Try filename*= (RFC 5987)
    const rfc5987 = /filename\*=([^']*)'[^']*'([^;]+)$/i.exec(cd);
    if (rfc5987 && rfc5987[2]) {
        try {
            return decodeURIComponent(rfc5987[2]);
        } catch (_) {
            return rfc5987[2];
        }
    }
    // Try plain filename="..."
    const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(cd);
    if (plain && plain[1]) return plain[1];
    return null;
};

export const saveBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }, 0);
};
