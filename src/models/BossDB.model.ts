export interface IBossDBLocation {
    protocol: string;
    server: string;
    uri: string;
    xs: number[];
    ys: number[];
    zs: number[];
    res: number;
}

export interface IBossDBPublication {
    authors: string[];
    citationName: string;
    name: string;
    url: string;
    DOI: string;
}

export interface IBossDBLink {
    name: string;
    url: string;
}

export interface IBossDBNeuroglancer {
    Name: string;
    URI: string;
}

export interface IBossDBChannel {
    name: string;
    type?: string;
}

export interface IBossDBExperiment {
    id: string;
    name: string;
    bossdb_uri: string;
}

export interface IBossDBProject {
    name: string;
    id: string;
    doi: string;
    public: boolean;
    date: string;
    hero: string;
    media: string;
    locations: IBossDBLocation[];
    species: string[];
    brainloc: string;
    blurb: string;
    publications: IBossDBPublication[];
    links: IBossDBLink[];
    description: string[];
    tags: string[];
    neuroglancer: IBossDBNeuroglancer;
    segmentation: string[];
    connectomes: string[];
    dataTypes: string[];
    experiments: IBossDBExperiment[];
    status: string;
    collections: string[];
}

export interface IBossDBResponse {
    [projectId: string]: IBossDBProject;
}

export interface IBossDBMetadataList<TAttributes> {
    data: IBossDBMetadataResource<TAttributes>[];
    count: number;
    schema?: string;
    endpoints?: Record<string, string>;
    server_time?: string;
}

export interface IBossDBMetadataResource<TAttributes> {
    type: string;
    id: string;
    attributes: TAttributes;
}

export interface IBossDBMetadataContributor {
    Name?: string;
    Email?: string;
    Creator?: boolean;
    ContributorType?: string;
    NameType?: string;
    NameIdentifier?: string;
    NameIdentifierScheme?: string;
    Affiliation?: string;
    AffiliationIdentifier?: string;
    AffiliationIdentifierScheme?: string;
}

export interface IBossDBMetadataLicense {
    Rights?: string;
    Rights_URI?: string;
}

export interface IBossDBMetadataLink {
    Name?: string;
    URI?: string;
}

export interface IBossDBMetadataTaxonomy {
    TaxonomyID?: string;
    CurrentName?: string;
    GenbankCommonName?: string;
    NCBIBLASTName?: string;
    RANK?: string;
    GeneticCode?: string;
    MitochondrialGeneticCode?: string;
    CommonName?: string[];
}

export interface IBossDBMetadataImage {
    ImageBanner?: string;
    ImageTile?: string;
    ImageHero?: string;
}

export interface IBossDBMetadataPublication {
    Name?: string;
    URI?: string;
    Authors?: string[];
    RelatedIdentifier?: string;
    RelatedIdentifierType?: string;
    RelationType?: string;
    Citation?: string;
}

export interface IBossDBMetadataFunding {
    FundingEntity?: string;
    AwardIdentifier?: string;
    FundingReferenceIdentifier?: string;
    FundingReferenceIdentifierType?: string;
    AwardTitle?: string;
}

export interface IBossDBMetadataCoordinateFrame {
    Name?: string;
    Xs?: number[];
    Ys?: number[];
    Zs?: number[];
}

export interface IBossDBMetadataVoxelSize {
    X?: number;
    Y?: number;
    Z?: number;
}

export interface IBossDBMetadataImageResolution {
    VoxelSize?: IBossDBMetadataVoxelSize;
    VoxelUnit?: string;
}

export interface IBossDBMetadataBrainLocation {
    Name?: string;
    Location?: string;
    BrainRegionName?: string[];
    Orientation?: string[];
    OrientationType?: string;
}

export interface IBossDBMetadataProjectAttributes {
    _id?: unknown;
    ID?: string;
    Name?: string;
    Title?: string;
    ShortTitle?: string;
    Description?: string;
    BossDBURI?: string;
    PublicationDOI?: string;
    Year?: number;
    Keywords?: string[];
    Public?: boolean;
    Species?: string[];
    Links?: IBossDBMetadataLink[];
    License?: IBossDBMetadataLicense;
    Creator?: IBossDBMetadataContributor | null;
    PointOfContact?: string;
    Contributors?: IBossDBMetadataContributor[];
    Acknowledgements?: string;
    Funding?: IBossDBMetadataFunding[];
    DateCreated?: string;
    DateModified?: string;
    Version?: number;
    SocialMedia?: string;
    Publications?: IBossDBMetadataPublication[];
    Image?: IBossDBMetadataImage | null;
    Media?: string;
    Taxonomy?: IBossDBMetadataTaxonomy[];
    ImagingModalities?: string[];
    ImagingModalitySpecific?: string[];
    GeneralModality?: string;
    GeneralModalityOther?: string;
    DataTypes?: string[];
    ImageLocations?: string[];
    Methods?: string;
    TechnicalInfo?: string;
    Status?: string;
    CreatedBy?: string;
    ProjectPageDescription?: string[];
    BrainLocationImage?: string;
    Locations?: IBossDBLocation[];
    NeuroglancerLink?: IBossDBMetadataLink | null;
    DOI?: string;
    Segmentation?: string[];
    Connectomes?: string[];
    Collections?: string[];
}

export interface IBossDBMetadataCollectionAttributes {
    _id?: unknown;
    ID?: string;
    BossDBURI?: string;
    Name?: string;
    Description?: string;
    Public?: boolean;
    Creator?: IBossDBMetadataContributor | null;
    Contributors?: IBossDBMetadataContributor[];
    DateCreated?: string;
    DateModified?: string;
    Version?: number;
    License?: IBossDBMetadataLicense;
    Acknowledgements?: string;
    Citations?: IBossDBMetadataPublication[];
    Species?: string[];
    Taxonomy?: IBossDBMetadataTaxonomy[];
    Projects?: string[];
}

export interface IBossDBMetadataExperimentAttributes {
    _id?: unknown;
    ID?: string;
    BossDBURI?: string;
    Name?: string;
    Description?: string;
    Public?: boolean;
    Collection?: string;
    Creator?: IBossDBMetadataContributor | null;
    Contributors?: IBossDBMetadataContributor[];
    DateCreated?: string;
    DateModified?: string;
    Version?: number;
    License?: IBossDBMetadataLicense;
    Species?: string;
    ImageLocation?: IBossDBMetadataBrainLocation;
    Protocol?: IBossDBMetadataLink | null;
    Taxonomy?: IBossDBMetadataTaxonomy;
    Age?: string;
    AgeUnit?: string;
    Sex?: string;
    CoordinateFrame?: IBossDBMetadataCoordinateFrame;
    ImageResolution?: IBossDBMetadataImageResolution | null;
}

export type BossDBMetadataChannelType = 'Image' | 'Segmentation' | 'Annotation';
export type BossDBMetadataDataType = 'Imagery' | 'Segmentation' | 'Skeletons' | 'Connectome' | 'Other';

export interface IBossDBMetadataLightMicroscopyAttributes {
    MicroscopeType?: string;
    MicroscopeManufacturerAndModel?: string;
    ObjectiveManufacturerAndModel?: string;
    ObjectiveMagnification?: string;
    DetectorType?: string;
    DetectorManufacturerAndModel?: string;
    IlluminationWavelength?: string;
    DetectionWavelength?: string;
    SampleTemperature?: string;
    XSize?: number;
    YSize?: number;
    ZSize?: number;
    Gbyte?: number;
    StepSizeX?: number;
    StepSizeY?: number;
    StepSizeZ?: number;
    StepSizeT?: number;
    Slices?: number;
    t?: number;
    ImageOrientation?: string;
    Landmark?: string;
}

export interface IBossDBMetadataElectronMicroscopyAttributes {
    MicroscopeType?: string;
    MicroscopeManufacturerAndModel?: string;
    ObjectiveManufacturerAndModel?: string;
    SamplePreparation?: string;
    ImagingModality?: string;
    XSize?: number;
    YSize?: number;
    ZSize?: number;
    Isotropic?: boolean;
    StepSizeX?: number;
    StepSizeY?: number;
    StepSizeZ?: number;
    Slices?: number;
    Alignment?: string;
}

export interface IBossDBMetadataChannelAttributes {
    _id?: unknown;
    ID?: string;
    BossDBURI?: string;
    Name?: string;
    Description?: string;
    Public?: boolean;
    Creator?: IBossDBMetadataContributor | null;
    Contributors?: IBossDBMetadataContributor[];
    DateCreated?: string;
    Experiment?: string;
    Version?: number;
    License?: IBossDBMetadataLicense;
    ImagingModalityGeneral?: string;
    ImagingModalitySpecific?: string;
    ImageResolution?: IBossDBMetadataImageResolution | null;
    ChannelType?: BossDBMetadataChannelType | string;
    DataType?: BossDBMetadataDataType | string;
    VisualizationColor?: string;
    ImageExtent?: number;
    LightMicroscopyAttributes?: IBossDBMetadataLightMicroscopyAttributes | null;
    ElectronMicroscopyAttributes?: IBossDBMetadataElectronMicroscopyAttributes | null;
}
