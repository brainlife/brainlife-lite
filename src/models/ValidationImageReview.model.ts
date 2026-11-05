export type ReviewMetricGroup = 'raw' | 'target_informed_neighbor_corrected';
export type ReviewLayer = 'microscopy' | 'prediction' | 'reference';
export type ReviewOverlay = 'prediction' | 'reference' | 'errors';
export type ReviewImage = {
    id: string;
    label: string;
    subject: string;
    stain: string;
    target: string;
    modality: string;
    filename: string;
    metrics: Partial<Record<ReviewMetricGroup, Record<string, number | null>>>;
};
export type ImageReview = { batchId: string; team: string; referenceAllowed: boolean; images: ReviewImage[] };
