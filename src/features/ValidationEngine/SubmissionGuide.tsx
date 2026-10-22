import { Accordion, AccordionDetails, AccordionSummary, Box, Stack, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';

export default function SubmissionGuide({ aliases }: { aliases: string[] }) {
    return (
        <Accordion defaultExpanded disableGutters elevation={0} sx={{ bgcolor: 'action.hover', borderRadius: 2 }}>
            <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                <Box>
                    <Typography fontWeight={700}>Competition instructions</Typography>
                    <Typography variant="body2">
                        One .nii.gz prediction for every input. Keep the subject folders and replace desc-gt with
                        desc-pred.
                    </Typography>
                </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ maxHeight: 420, overflowY: 'auto' }}>
                <Stack
                    spacing={2}
                    sx={{
                        fontFamily: (theme) => theme.typography.fontFamily,
                        '& h3': { fontSize: '1rem', fontWeight: 700 },
                        '& p, & li': { fontSize: '0.875rem' },
                        '& pre': { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontSize: '0.8rem' },
                    }}
                >
                    <Typography component="h3">Objective</Typography>
                    <Typography>
                        The goal of this competition is to develop an automated method for segmenting microscopy images
                        and generating segmentation masks that accurately identify the target structures. Participants
                        will receive a set of NIfTI files (.nii.gz) and must generate a corresponding segmentation file
                        for each input.
                    </Typography>
                    <Typography component="h3">Input data</Typography>
                    <Typography>
                        Participants receive microscopy images organized by anonymous subject. The reference
                        segmentation masks are hidden and used only for evaluation. Each file follows this naming
                        convention:
                    </Typography>
                    <Box component="pre">sub-00001/sub-00001_stain-PV_seg-WM1_desc-gt_SPIM.nii.gz</Box>
                    <Box component="ul" sx={{ m: 0, pl: 3 }}>
                        <li>sub-00001: Anonymous subject identifier.</li>
                        <li>stain-PV: Staining marker.</li>
                        <li>seg-WM1: Segmentation target.</li>
                        <li>
                            desc-gt: A label in the supplied image filename; the reference segmentation mask stays
                            private.
                        </li>
                        <li>SPIM: Imaging modality.</li>
                        <li>.nii.gz: Compressed NIfTI file format.</li>
                    </Box>
                    <Typography>
                        Use the exact anonymous labels on your provided files. Assigned labels:{' '}
                        {aliases.map((alias) => `sub-${alias}`).join(', ') || 'Waiting for administrator setup'}. For
                        example, sub-01 and sub-00001 are different labels. Original reference subject names and
                        filenames remain private.
                    </Typography>
                    <Typography component="h3">Expected output</Typography>
                    <Typography>
                        For each provided file, generate one corresponding segmentation prediction. Keep the directory
                        structure and filename, replacing only desc-gt with desc-pred.
                    </Typography>
                    <Box component="pre">
                        {
                            'Input:\nsub-00001/sub-00001_stain-PV_seg-WM1_desc-gt_SPIM.nii.gz\n\nExpected output:\nsub-00001/sub-00001_stain-PV_seg-WM1_desc-pred_SPIM.nii.gz'
                        }
                    </Box>
                    <Box component="ol" sx={{ m: 0, pl: 3 }}>
                        <li>File format: Save all predictions as compressed NIfTI files (.nii.gz).</li>
                        <li>
                            Naming convention: Preserve the original filename, replacing only desc-gt with desc-pred.
                        </li>
                        <li>Directory structure: Preserve the original subject directory structure.</li>
                        <li>
                            Image dimensions: Predictions must have the same dimensions as their corresponding inputs.
                        </li>
                        <li>
                            Spatial alignment: Preserve the original image orientation, voxel spacing, and spatial
                            coordinates.
                        </li>
                        <li>Segmentation values: Save segmentation labels, not probability maps.</li>
                    </Box>
                    <Typography component="h3">Submission structure</Typography>
                    <Box component="pre">
                        {
                            'submission/\n├── sub-00001/\n│   └── sub-00001_stain-PV_seg-WM1_desc-pred_SPIM.nii.gz\n├── sub-00002/\n│   └── sub-00002_stain-PV_seg-WM1_desc-pred_SPIM.nii.gz\n├── sub-00003/\n│   └── sub-00003_stain-PV_seg-WM1_desc-pred_SPIM.nii.gz\n└── …'
                        }
                    </Box>
                    <Typography>
                        Each input file must have exactly one prediction. Choose the submission folder to keep its
                        subject folders. For a challenge with only one required file, you can choose that file directly.
                        For parcellations, also include label.json in the image’s subject folder.
                    </Typography>
                    <Typography component="h3">Evaluation</Typography>
                    <Typography>
                        Submitted segmentations will be compared against private reference segmentations using
                        quantitative segmentation metrics. Evaluation considers:
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 3 }}>
                        <li>Segmentation accuracy: Agreement between predicted and reference labels.</li>
                        <li>Spatial overlap: Similarity between predicted and reference regions.</li>
                        <li>Completeness: Predictions for every required file.</li>
                    </Box>
                    <Typography component="h3">Before submitting</Typography>
                    <Box component="ul" sx={{ m: 0, pl: 3 }}>
                        <li>Include every required prediction.</li>
                        <li>Check filenames and subject folders against the provided dataset.</li>
                        <li>Check that your NIfTI files are valid and readable.</li>
                        <li>Keep the dimensions and spatial orientation of the corresponding inputs.</li>
                    </Box>
                    <Typography>
                        Submissions that do not follow these requirements may be excluded from evaluation.
                    </Typography>
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}
