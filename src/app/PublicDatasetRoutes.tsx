import { Navigate, Route } from 'react-router-dom';
import BossDBData from '@/features/BossDB/BossDBData';
import BossDBOverview from '@/features/BossDB/BossDBOverview';
import BossDBPage from '@/features/BossDB/BossDBPage';
import BossDBSearchPage from '@/features/BossDB/BossDBSearchPage';
import CollectionData from '@/features/Collection/CollectionData';
import CollectionOverview from '@/features/Collection/CollectionOverview';
import CollectionPage from '@/features/Collection/CollectionPage';
import CollectionsSearchPage from '@/features/Collections/CollectionsSearchPage';
import DANDIData from '@/features/DANDI/DANDIData';
import DANDIOverview from '@/features/DANDI/DANDIOverview';
import DANDIPage from '@/features/DANDI/DANDIPage';
import DANDISearchPage from '@/features/DANDI/DANDISearchPage';
import EmberOverview from '@/features/EMBER/EMBEROverview';
import EmberPage from '@/features/EMBER/EMBERPage';
import EmberData from '@/features/EMBER/EmberData';
import EmberSearchPage from '@/features/EMBER/EmberSearchPage';
import PublicDatasetsAggregatePage from '@/features/PublicDatasetsAggregate/PublicDatasetsAggregatePage';

export function publicDatasetRoutes() {
    return [
        <Route key="/public-datasets" path="/public-datasets" element={<PublicDatasetsAggregatePage />} />,
        <Route key="/public-datasets/library" path="/public-datasets/library" element={<CollectionsSearchPage />} />,
        <Route
            key="/public-datasets/library/:collectionId"
            path="/public-datasets/library/:collectionId"
            element={<CollectionPage />}
        >
            <Route index element={<CollectionOverview />} />
            <Route path="data" element={<CollectionData />} />
            <Route path="info" element={<Navigate replace to=".." />} />
        </Route>,
        <Route key="/public-datasets/dandi" path="/public-datasets/dandi" element={<DANDISearchPage />} />,
        <Route
            key="/public-datasets/dandi/:identifier"
            path="/public-datasets/dandi/:identifier"
            element={<DANDIPage />}
        >
            <Route index element={<DANDIOverview />} />
            <Route path="data" element={<DANDIData />} />
        </Route>,
        <Route key="/public-datasets/ember" path="/public-datasets/ember" element={<EmberSearchPage />} />,
        <Route
            key="/public-datasets/ember/:identifier"
            path="/public-datasets/ember/:identifier"
            element={<EmberPage />}
        >
            <Route index element={<EmberOverview />} />
            <Route path="data" element={<EmberData />} />
        </Route>,
        <Route key="/public-datasets/bossdb" path="/public-datasets/bossdb" element={<BossDBSearchPage />} />,
        <Route
            key="/public-datasets/bossdb/:identifier"
            path="/public-datasets/bossdb/:identifier"
            element={<BossDBPage />}
        >
            <Route index element={<BossDBOverview />} />
            <Route path="data" element={<BossDBData />} />
        </Route>,
    ];
}
