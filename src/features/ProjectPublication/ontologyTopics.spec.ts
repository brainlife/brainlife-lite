import { describe, expect, it } from 'vitest';
import ONTOLOGY_TOPICS, { mergeOntologyTopics, ontologyTopicMatches } from './ontologyTopics';

describe('publication ontology topics', () => {
    it('ports every unique legacy seed topic', () => {
        expect(ONTOLOGY_TOPICS).toHaveLength(53);
        expect(new Set(ONTOLOGY_TOPICS.map((topic) => topic.id)).size).toBe(53);
        expect(new Set(ONTOLOGY_TOPICS.map((topic) => topic.category))).toEqual(
            new Set([
                'Anatomy',
                'Imaging Modality',
                'Data Type',
                'Analysis Method',
                'Disorder / Condition',
                'Species / Organism',
                'Cognitive Domain',
                'Neuroscience Topic',
                'Software / Pipeline',
            ])
        );
    });

    it('preserves selected topics that are not in the curated seed list', () => {
        const externalTopic = {
            id: 'external-topic',
            label: 'External ontology concept',
            ontology: 'External',
        };

        const mergedTopics = mergeOntologyTopics([externalTopic]);

        expect(mergedTopics).toHaveLength(54);
        expect(mergedTopics).toContainEqual(externalTopic);
    });

    it('searches labels, categories, ontologies, descriptions, and synonyms', () => {
        const diffusionMri = ONTOLOGY_TOPICS.find((topic) => topic.id === 'modality-dmri');

        expect(diffusionMri).toBeDefined();
        expect(ontologyTopicMatches(diffusionMri!, 'DWI')).toBe(true);
        expect(ontologyTopicMatches(diffusionMri!, 'imaging modality')).toBe(true);
        expect(ontologyTopicMatches(diffusionMri!, 'unrelated phrase')).toBe(false);
    });
});
