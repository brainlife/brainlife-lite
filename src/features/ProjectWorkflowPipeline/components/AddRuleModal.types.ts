export interface IRuleInputControl {
    filterByExtraDatatypeTags: string[]; // maps to extra_datatype_tags, filter by extra datatype tags
    // maps to input_selection, elect to ignore input (only for optional values, though that's only enforced on the FE right now)
    // This is really counterintuitive but basically the backend expects either: boolean = use the input, "ignore" = don't use the input
    includeInput: boolean;
    inputMulticount: number | null;
    inputProjectOverride: string | null; // purposely unused for now
    inputSubject: string | null; // constrain to using just one subject
    inputSession: string | null; // constrain to using just one session
    filterByTags: string[]; // maps to input_tags, filter by object tags
}

export interface IRuleOutputControl {
    includeOutput: boolean;
    outputTagsToAdd: string[]; // automatically adds these tags to output objects
    description: string;
}
