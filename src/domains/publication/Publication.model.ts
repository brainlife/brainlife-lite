import { ITask } from '@/domains/instance/Instance.model';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IProject, IRelatedPaper } from '@/domains/project/Project.model';

export interface IPublicationReleaseApp {
    app?: string | IApp;
    count?: number;
    task?: ITask;
    _id?: string;
}

export interface IPublicationReleaseSet {
    count?: number;
    datatype?: Pick<IDataType, 'desc' | 'groupAnalysis' | 'name' | '_id'>;
    datatype_tags?: string[];
    size?: number;
    subjects?: string[];
    tags?: string[];
    _id?: string;
}

export interface IGAArchive {
    _id?: string;
    sectask_id?: string;
    notebook?: string;
    name?: string;
    dataset_id?: string;
    container?: string;
}

export interface IPublicationRelease {
    apps?: IPublicationReleaseApp[];
    create_date?: string;
    gaarchives?: IGAArchive[]; // notebooks archived for group analyses
    name?: string;
    desc?: string;
    removed?: boolean;
    sessions?: number;
    sets?: IPublicationReleaseSet[];
    subjects?: number;
    _id?: string;
}

export interface IFunding {
    funder?: string;
    id?: string; // funding identifier (like grant number)
    _id?: string;
}

export interface IPublicationOntologyTopic {
    id: string;
    label: string;
    ontology?: string;
    iri?: string;
    category?: string;
    description?: string;
    synonyms?: string[];
}

export interface IPublicationGroupAuthor {
    name?: string;
    aff?: number[];
}

export interface IPublicationGroupSubject {
    label?: string;
    paths?: string[];
}

export interface IPublicationGroupResource {
    label?: string;
    url?: string;
}

export interface IPublicationGroupViewerLink {
    title?: string;
    url?: string;
}

export interface IPublicationGroupVisualization {
    url?: string;
    caption?: string;
}

export interface IPublicationGroupVideo {
    title?: string;
    url?: string;
}

export interface IPublicationGroupInteractiveVisualization {
    viewer?: string;
    datatype?: string;
    dataset_id?: string;
    s3bucket?: string;
    s3prefix?: string;
    files?: Record<string, string>;
    caption?: string;
    thumbnail?: string;
    autoload?: boolean;
}

export interface IPublicationGroup {
    _id?: string;
    name?: string;
    desc?: string;
    readme?: string;
    affiliations?: string[];
    authors?: Array<IPublicationGroupAuthor | string>;
    resources?: IPublicationGroupResource[];
    subject?: string;
    subjects?: IPublicationGroupSubject[];
    s3bucket?: string;
    s3prefix?: string;
    selectedPaths?: string[];
    groupBySubject?: boolean;
    cohortRestrict?: boolean;
    allowedCohorts?: string[];
    usageNotes?: string;
    visualizations?: IPublicationGroupVisualization[];
    viewerLinks?: IPublicationGroupViewerLink[];
    videoPlaylist?: IPublicationGroupVideo[];
    interactiveVisualizations?: IPublicationGroupInteractiveVisualization[];
    apps?: Array<string | IApp>;
    removed?: boolean;
}

export interface IPublicationDatasetFilter {
    selectedItems?: Record<string, boolean>;
}

export type IPublicationRequest = Omit<IPublication, 'project'> & { project?: string };
export interface IPublication {
    _id?: string;
    __v?: number;
    authors?: string[];
    contributors?: string[];
    create_date?: string;
    desc?: string;
    fundings?: IFunding[];
    license?: string;
    name?: string;
    project?: IProject | string;
    readme?: string;
    bannerImage?: string;
    heroGradient?: string;
    slug?: string;
    paper_doi?: string;
    groups?: IPublicationGroup[];
    datasetFilter?: IPublicationDatasetFilter;
    relatedPapers?: IRelatedPaper[];
    doi?: string;
    releases?: IPublicationRelease[];
    removed?: boolean;
    tags?: string[];
    ontologyTopics?: IPublicationOntologyTopic[];
    user_id?: string;
}

/** Auth profile substituted for an author or contributor id when `deref_contacts` is set. */
export interface IPublicationContact {
    _id?: string;
    sub?: number;
    username?: string;
    fullname?: string;
    email?: string;
    active?: boolean;
    profile?: {
        public?: {
            institution?: string;
            bio?: string;
            location?: string;
            position?: string;
            showOnMap?: boolean;
            lat?: string | number;
            lng?: string | number;
        };
        private?: {
            position?: string;
            purpose?: string;
            aup?: string;
            notification?: {
                process_sound?: boolean | null;
            };
        };
    };
    times?: {
        register?: string;
        confirm_email?: string;
        local_login?: string;
    };
}

export interface IPublicationDua {
    enabled?: boolean;
    title?: string;
    content?: string;
    requiredExternalStepsText?: string;
    requireScrollToAgree?: boolean;
    acknowledgements?: unknown[];
    version?: string;
    updatedAt?: string;
    allowedDownloadRules?: unknown[];
}

export interface IPublicationDetailGroupAuthor extends IPublicationGroupAuthor {
    _id?: string;
}

export interface IPublicationDetailGroupSubject extends IPublicationGroupSubject {
    _id?: string;
}

export interface IPublicationDetailGroup extends Omit<IPublicationGroup, 'authors' | 'apps' | 'subjects'> {
    authors?: IPublicationDetailGroupAuthor[];
    apps?: IApp[];
    subjects?: IPublicationDetailGroupSubject[];
    dua?: IPublicationDua;
}

export interface IPublicationDetailReleaseApp extends Omit<IPublicationReleaseApp, 'app'> {
    app?: IApp;
}

export interface IPublicationDetailRelease extends Omit<IPublicationRelease, 'apps'> {
    apps?: IPublicationDetailReleaseApp[];
}

/** Publication returned when project, release apps, and group apps are populated and contacts are dereferenced. */
export interface IPublicationDetail
    extends Omit<IPublication, 'authors' | 'contributors' | 'project' | 'groups' | 'releases'> {
    authors?: IPublicationContact[];
    contributors?: IPublicationContact[];
    project?: IProject;
    groups?: IPublicationDetailGroup[];
    releases?: IPublicationDetailRelease[];
    dua?: IPublicationDua;
}
