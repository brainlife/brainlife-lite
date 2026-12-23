import plainHttp from '@/lib/plainHttp';

export function putUploadPart(target: string, part: Blob, onUploadProgress: (loaded: number) => void) {
    return plainHttp.put(target, part, {
        headers: { 'Content-Type': 'application/octet-stream' },
        onUploadProgress: (event) => onUploadProgress(event.loaded),
    });
}
