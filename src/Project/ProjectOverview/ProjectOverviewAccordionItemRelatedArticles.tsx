import {
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Badge,
    Box,
    Heading,
    Link,
    Text,
} from '@chakra-ui/react';
import './ProjectOverview.styles.css';
import ExpandableText from '../../components/ExpandableText';
import { forwardRef } from 'react';

const fakePapers = [
    {
        title: 'Fusion In Diffusion Mri For Improved Fibre Orientation Estimation An Application To The 3t And 7t Data Of The Human Connectome Project',
        paper: 'NeuroImage',
        year: '2016',
        doi: '10.1016/j.neuroimage.2016.04.014',
        publishDate: '2016-06-30',
        abstract:
            'Determining the acquisition parameters in diffusion magnetic resonance imaging (dMRI) is governed by a series of trade-offs. Images of lower resolution have less spatial specificity but higher signal to noise ratio (SNR). At the same time higher angular contrast, important for resolving complex fibre patterns, also yields lower SNR. Considering these trade-offs, the Human Connectome Project (HCP) acquires high quality dMRI data for the same subjects at different field strengths (3T and 7T), which are publically released. Due to differences in the signal behavior and in the underlying scanner hardware, the HCP 3T and 7T data have complementary features in k- and q-space. The 3T dMRI has higher angular contrast and resolution, while the 7T dMRI has higher spatial resolution. Given the availability of these datasets, we explore the idea of fusing them together with the aim of combining their benefits. We extend a previously proposed data-fusion framework and apply it to integrate both datasets from the same subject into a single joint analysis. We use a generative model for performing parametric spherical deconvolution and estimate fibre orientations by simultaneously using data acquired under different protocols. We illustrate unique features from each dataset and how they are retained after fusion. We further show that this allows us to complement benefits and improve brain connectivity analysis compared to analyzing each of the datasets individually.',
        authors: [
            'Stamatios N. Sotiropoulos',
            'Moisés Hernández-Fernández',
            'An T.Vu',
            'Jesper L. R. Andersson',
            'Steen Moeller',
            'Essa Yacoub',
            'Christophe Lenglet',
            'Kamil Ugurbil',
            'Timothy Edward John Behrens',
            'Saâd Jbabdi',
        ],
        tags: [
            'connectome',
            'human connectome project',
            'orientation',
            'generative model',
            'image resolution',
            'deconvolution',
            'diffusion MRI',
            'computer vision',
            'computer science',
            'magnetic resonance imaging',
            'white matter',
            'artificial intelligence',
        ],
    },
    {
        title: 'Mgh Usc Human Connectome Project Datasets With Ultra High B Value Diffusion Mri',
        paper: 'NeuroImage',
        year: '2015',
        doi: '10.1016/j.neuroimage.2015.08.075',
        publishDate: '2015-12-31',
        abstract:
            'The MGH-USC CONNECTOM MRI scanner housed at the Massachusetts General Hospital (MGH) is a major hardware innovation of the Human Connectome Project (HCP). The 3T CONNECTOM scanner is capable of producing a magnetic field gradient of up to 300 mT/m strength for in vivo human brain imaging, which greatly shortens the time spent on diffusion encoding, and decreases the signal loss due to T2 decay. To demonstrate the capability of the novel gradient system, data of healthy adult participants were acquired for this MGH-USC Adult Diffusion Dataset (N=35), minimally preprocessed, and shared through the Laboratory of Neuro Imaging Image Data Archive (LONI IDA) and the WU-Minn Connectome Database (ConnectomeDB). Another purpose of sharing the data is to facilitate methodological studies of diffusion MRI (dMRI) analyses utilizing high diffusion contrast, which perhaps is not easily feasible with standard MR gradient system. In addition, acquisition of the MGH-Harvard-USC Lifespan Dataset is currently underway to include 120 healthy participants ranging from 8 to 90 years old, which will also be shared through LONI IDA and ConnectomeDB. Here we describe the efforts of the MGH-USC HCP consortium in acquiring and sharing the ultra-high b-value diffusion MRI data and provide a report on data preprocessing and access. We conclude with a demonstration of the example data, along with results of standard diffusion analyses, including q-ball Orientation Distribution Function (ODF) reconstruction and tractography.',
        authors: [
            'Qiuyun Fan',
            'Thomas Witzel',
            'Aapo Nummenmaa',
            'Koene R. A. Van Dijk',
            'John D. Van Horn',
            'Michelle K. Drews',
            'Leah H. Somerville',
            'Margaret A. Sheridan',
            'Rosario M. Santillana',
            'Jenna Snyder',
            'Trey Hedden',
            'Emily E. Shaw',
            'Marisa O. Holllinshead',
            'Ville Renvall',
            'Roberta Zanzonico',
            'Boris Keil',
            'Stephen F. Cauley',
            'Jonathan R. Polimeni',
            'M. Dylan Tisdall',
            'Randy L. Buckner',
            'Van J. Wedeen',
            'Lawrence L. Wald',
            'Arthur W. Toga',
            'Bruce R. Rosen',
        ],
        tags: [
            'connectome',
            'human connectome project',
            'laboratory of neuro imaging',
            'diffusion mri',
            'tractography',
            'orientation',
            'pattern recognition',
            'simulation',
            'computer science',
            'artificial intelligence',
        ],
    },
];

const ProjectOverviewAccordionItemRelatedArticles = forwardRef(function ProjectOverviewAccordionItemRelatedArticles(
    props,
    ref: React.ForwardedRef<HTMLDivElement>
) {
    return (
        <AccordionItem ref={ref}>
            <AccordionButton className="accordion-button">
                <Box flexGrow={1}>
                    <Heading size="md" color="primary" py={4} textAlign="left">
                        Related Articles
                    </Heading>
                </Box>
                <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
                <Box>
                    <Text mb="4" fontSize="sm" color="muted">
                        We found the following journals/articles related to this project based on name/description
                    </Text>

                    <Box>
                        {fakePapers.map((paper) => (
                            <Box mb="4" key={paper.doi}>
                                <Box>
                                    {paper.tags.map((tag) => (
                                        <Badge mb="1" mr="1" key={tag} colorScheme="gray">
                                            {tag}
                                        </Badge>
                                    ))}
                                </Box>
                                <Box my="1">
                                    {paper.doi && (
                                        <Badge as={Link} fontSize="sm" mb="1" mr="1" colorScheme="primary">
                                            DOI: {paper.doi}
                                        </Badge>
                                    )}
                                    {paper.publishDate && (
                                        <Badge fontSize="sm" mb="1" mr="1" colorScheme="blue">
                                            {paper.publishDate}
                                        </Badge>
                                    )}
                                </Box>

                                <Heading color="secondary" size="sm">
                                    {paper.title ? `[${paper.year}] ` : paper.year}
                                    {paper.title}
                                </Heading>
                                <Text color="muted">{paper.authors.map((author) => author).join(', ')}</Text>
                                <ExpandableText noOfLines={3} text={paper.abstract}></ExpandableText>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </AccordionPanel>
        </AccordionItem>
    );
});

export default ProjectOverviewAccordionItemRelatedArticles;
