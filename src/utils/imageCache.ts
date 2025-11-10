// Image cache utility for better performance
class ImageCache {
    private cache = new Map<string, HTMLImageElement>();
    private loading = new Set<string>();
    private maxSize = 100; // Maximum number of cached images

    // Preload image and return promise
    preloadImage(url: string): Promise<HTMLImageElement> {
        // Return cached image if available
        if (this.cache.has(url)) {
            return Promise.resolve(this.cache.get(url)!);
        }

        // Return existing promise if already loading
        if (this.loading.has(url)) {
            return new Promise((resolve, reject) => {
                const checkLoading = () => {
                    if (this.cache.has(url)) {
                        resolve(this.cache.get(url)!);
                    } else if (!this.loading.has(url)) {
                        reject(new Error('Image loading failed'));
                    } else {
                        setTimeout(checkLoading, 100);
                    }
                };
                checkLoading();
            });
        }

        // Start loading image
        this.loading.add(url);

        return new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                this.loading.delete(url);

                // Manage cache size
                if (this.cache.size >= this.maxSize) {
                    // Remove oldest entry (simple LRU)
                    const firstKey = this.cache.keys().next().value;
                    if (firstKey) {
                        this.cache.delete(firstKey);
                    }
                }

                this.cache.set(url, img);
                resolve(img);
            };

            img.onerror = () => {
                this.loading.delete(url);
                reject(new Error(`Failed to load image: ${url} - Network error`));
            };

            // Set source to start loading
            img.src = url;
        });
    }

    // Check if image is cached
    isCached(url: string): boolean {
        return this.cache.has(url);
    }

    // Get cached image
    getCached(url: string): HTMLImageElement | null {
        return this.cache.get(url) || null;
    }

    // Clear cache
    clear(): void {
        this.cache.clear();
        this.loading.clear();
    }

    // Get cache stats
    getStats() {
        return {
            cached: this.cache.size,
            loading: this.loading.size,
            maxSize: this.maxSize,
        };
    }
}

// Export singleton instance
export const imageCache = new ImageCache();
export default ImageCache;
