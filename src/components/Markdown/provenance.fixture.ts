import type { IProvSegmentInput } from './provenance';

// Real GRIN2A answer captured from the SKAI backend. Notable because the provenance segment text
// does NOT match the source verbatim: the table rows are re-emitted with padded columns and some
// list items carry doubled trailing spaces. A verbatim indexOf drops those segments; the
// whitespace-tolerant matcher recovers them.
export const GRIN2A_SOURCE =
    "- The gene **GRIN2A** in the mouse brain encodes the protein **Glutamate receptor ionotropic, NMDA 2A subunit (GluN2A)**. \n- This protein is a component of **N-methyl-D-aspartate (NMDA) receptors (NMDARs)**, which function as heterotetrameric, ligand-gated cation channels with high calcium permeability and voltage-dependent block by magnesium ions. \n- The GluN2A subunit influences channel properties including activation, deactivation, desensitization kinetics, pH sensitivity, and calcium permeability. \n- NMDA receptors containing GluN2A are critically involved in synaptic plasticity, playing roles in learning and memory formation by mediating excitatory postsynaptic currents and long-term potentiation (This functional detail aligns with the known roles of NMDA receptors but was not explicitly detailed in available evidence, so it cannot be fully confirmed here). \n- The protein is mainly located at **postsynaptic membranes**, **dendritic spines**, and neuronal cell membranes, with expression detected broadly in brain regions such as the **striatum, forebrain, cerebellum, brain cortex, piriform cortex, hippocampus, caudate-putamen, dentate gyrus, and granule cell layer** (This detailed regional expression in mouse brain could not be explicitly confirmed from the retrieved data because underlying expression data or regional specificity was not available in the evidence provided). \n- Pathogenic variants of GRIN2A documented in ClinVar include multiple single nucleotide variants associated with neurological disorders. Examples of pathogenic variants include:\n\n| Variant (cDNA) | Protein Change | ClinVar ID | Type | Citation |\n|---------------------|-------------------|------------|--------------------------|----------|\n| c.2448C>A | p.Asn816Lys | 4857505 | Single nucleotide variant | |\n| c.2123T>G | p.Phe708Cys | 4857491 | Single nucleotide variant | |\n| c.454C>T | p.Gln152Ter | - | (implied pathogenic) | |\n\n- Recent literature documents studies of **Grin2a mutant mice** showing **brain-region-specific changes in neurons and glia** and **dysregulation of dopamine signaling**, providing insights into functional consequences of Grin2a mutations relevant to neuropsychiatric disorders such as schizophrenia. \n- Functional studies focus on electrophysiological abnormalities, synaptic dysfunction, and behavioral phenotypes in these mouse models (additional details on mechanistic insights could not be determined from the available evidence). \n\nThus, the current evidence supports GRIN2A's function as an NMDA receptor subunit in the mouse brain, documents specific pathogenic variants, and indicates recent research on mutant mice emphasizing neurological consequences.";

export const GRIN2A_SEGMENTS: IProvSegmentInput[] = [
    {
        text: '- The gene **GRIN2A** in the mouse brain encodes the protein **Glutamate receptor ionotropic, NMDA 2A subunit (GluN2A)**.',
        evidence_ids: ['E5'],
    },
    {
        text: '- This protein is a component of **N-methyl-D-aspartate (NMDA) receptors (NMDARs)**, which function as heterotetrameric, ligand-gated cation channels with high calcium permeability and voltage-dependent block by magnesium ions.',
        evidence_ids: ['E5'],
    },
    {
        text: '- The GluN2A subunit influences channel properties including activation, deactivation, desensitization kinetics, pH sensitivity, and calcium permeability.',
        evidence_ids: ['E5'],
    },
    {
        text: '- NMDA receptors containing GluN2A are critically involved in synaptic plasticity, playing roles in learning and memory formation by mediating excitatory postsynaptic currents and long-term potentiation (This functional detail aligns with the known roles of NMDA receptors but was not explicitly detailed in available evidence, so it cannot be fully confirmed here).  \n- The protein is mainly located at **postsynaptic membranes**, **dendritic spines**, and neuronal cell membranes, with expression detected broadly in brain regions such as the **striatum, forebrain, cerebellum, brain cortex, piriform cortex, hippocampus, caudate-putamen, dentate gyrus, and granule cell layer** (This detailed regional expression in mouse brain could not be explicitly confirmed from the retrieved data because underlying expression data or regional specificity was not available in the evidence provided).  \n- Pathogenic variants of GRIN2A documented in ClinVar include multiple single nucleotide variants associated with neurological disorders.',
        evidence_ids: ['E4'],
    },
    {
        text: 'Examples of pathogenic variants include:\n\n| Variant (cDNA)       | Protein Change    | ClinVar ID | Type                     | Citation |\n|---------------------|-------------------|------------|--------------------------|----------|\n| c.2448C>A           | p.Asn816Lys       | 4857505    | Single nucleotide variant |',
        evidence_ids: ['E4'],
    },
    {
        text: '|\n| c.2123T>G           | p.Phe708Cys       | 4857491    | Single nucleotide variant |',
        evidence_ids: ['E4'],
    },
    {
        text: '|\n| c.454C>T            | p.Gln152Ter       | -          | (implied pathogenic)      |',
        evidence_ids: ['E4'],
    },
    {
        text: '|\n\n- Recent literature documents studies of **Grin2a mutant mice** showing **brain-region-specific changes in neurons and glia** and **dysregulation of dopamine signaling**, providing insights into functional consequences of Grin2a mutations relevant to neuropsychiatric disorders such as schizophrenia.',
        evidence_ids: ['E1'],
    },
    {
        text: "- Functional studies focus on electrophysiological abnormalities, synaptic dysfunction, and behavioral phenotypes in these mouse models (additional details on mechanistic insights could not be determined from the available evidence).  \n\nThus, the current evidence supports GRIN2A's function as an NMDA receptor subunit in the mouse brain, documents specific pathogenic variants, and indicates recent research on mutant mice emphasizing neurological consequences.",
        evidence_ids: ['E1', 'E4', 'E5'],
    },
];
