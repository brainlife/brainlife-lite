import DisplayTaskConfigs from '@/components/DisplayTaskConfigs';
import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';

function SidePanelContentsRuleConfigs({ rule, app }: { rule: IRule | undefined; app: IApp | undefined }) {
    return <DisplayTaskConfigs originalAppConfig={app?.config} newRuleOrTaskConfig={rule?.config} />;
}

export default SidePanelContentsRuleConfigs;
