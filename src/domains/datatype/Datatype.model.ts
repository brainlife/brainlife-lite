export interface IDatatypeVisualizerOption {
    docker?: boolean;
    _id: string;
    ui?: string;
    name?: string;
    desc?: string;
    avatar?: string;
}

export interface IDatatypeStandard {
    name: string;
    relation: 'equivalent' | 'partial' | 'format';
    /** What it corresponds to in the standard, such as the BIDS "anat/T1w". */
    detail?: string;
}

export interface IDatatypeGovernance {
    /** MDTAA risk tier 1-5 by default. */
    tier?: number;
    tier_label?: string;
    tier_conditions?: string[];
    /** Nearest Brain Imaging Privacy expert-consensus entry: a separate scale, not an MDTAA tier. */
    identifiability?: {
        class: string;
        entry?: string;
        label?: string;
        reid?: number | null;
        singleout?: number | null;
        source?: string;
        url?: string;
        checked?: string;
        /** "unverified" until a person has checked that the entry fits this datatype. */
        review?: string;
    };
    metadata_check?: { tool: string; applies: boolean };
}

export interface IDataType {
    _id?: string;
    name?: string;
    desc?: string;
    files?: {
        _id?: string;
        id?: string;
        filename?: string;
        required: boolean;
        ext?: string;
        desc?: string;
        dirname?: string;
    }[];
    admins?: string[];
    validator_branch?: string;
    uis?: (string | IDatatypeVisualizerOption)[];
    groupAnalysis?: boolean;
    /** Community standards it follows (written by the datatype catalog). */
    standards?: IDatatypeStandard[];
    /** Default governance (written by the datatype catalog; absent until it is). */
    governance?: IDatatypeGovernance;
    /** How many apps read and write it (GET /datatype?apps=count). */
    apps?: { input: number; output: number };
    bids?: {
        _id: string;
        maps: {
            _id: string;
            src: string;
            dest: string;
        }[];
        derivatives: string;
    };
    validator?: string;
    samples?: string[];
    __v?: number;
    create_date?: string;
    datatype_tags?: (
        | string
        | {
              _id: string;
              desc: string;
              datatype_tag: string;
          }
    )[];
    readme?: string;
    version?: string;
    _datatype_tags?: string[];
    meta?: {
        id: string;
        type: string;
        required: boolean;
    }[];
}
