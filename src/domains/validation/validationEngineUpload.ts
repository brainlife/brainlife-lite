import axios from 'axios';

// Bare axios: never send the Brainlife bearer token to object storage.
export function putUploadPart(target: string, part: Blob, onUploadProgress: (loaded: number) => void) {
    return axios.put(target, part, {
        headers: { 'Content-Type': 'application/octet-stream' },
        onUploadProgress: (event) => onUploadProgress(event.loaded),
    });
}
