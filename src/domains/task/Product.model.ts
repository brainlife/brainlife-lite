export interface IBrainlifeProductImagePNG {
    base64?: string;
    name?: string;
}

export interface IBrainlifeProductPlotly {
    name?: string;
    data?: {
        type?: 'bar' | 'scatter3d';
        mode?: 'text';
        name?: string;
        x?: (string | number | null)[];
        y?: (string | number | null)[];
        z?: (string | number | null)[];
        text?: number[];
        textfont?: {
            color?: string;
            size?: number;
        };
        orientation?: 'h' | 'v';
    }[];
    layout?: {
        barmode?: 'stack';
        xaxis?: {
            title?: string;
        };
        yaxis?: {
            title?: string;
        };
        margin?: {
            t?: number;
            b?: number;
            l?: number;
            r?: number;
        };
    };
}

export interface IBrainlifeProductAlert {
    msg?: string;
}

export type TBrainlifeProduct = {
    type: 'image/png' | 'plotly' | 'error' | 'info' | 'warning' | 'danger' | 'success';
    desc?: string;
    _follow?: boolean;
} & IBrainlifeProductImagePNG &
    IBrainlifeProductPlotly &
    IBrainlifeProductAlert;

export interface IProduct {
    product?: {
        base_affine?: string;
        errors?: string[];
        warnings?: string[];
        meta?: Record<string, unknown>;
        tags?: string[];
        datatype_tags?: string[];
        brainlife?: TBrainlifeProduct[];
        headers?: string;
    };
    task_id?: string;
    __v?: number;
    _id?: string;
}
