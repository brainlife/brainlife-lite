#!/usr/bin/env node
// P7 (#514) PR 3: point imports at the new homes of ETaskStatus, IDataType and IRule.
// The declarations were cut and pasted into Task.model, Datatype.model and Rule.model by hand first.
import { moveExports } from './moveExports.mjs';

moveExports([
    {
        symbols: ['ETaskStatus'],
        from: 'src/domains/instance/Instance.model.ts',
        to: 'src/domains/task/Task.model.ts',
    },
    {
        symbols: ['IDataType', 'IDatatypeVisualizerOption', 'IDatatypeStandard', 'IDatatypeGovernance'],
        from: 'src/domains/app/App.model.ts',
        to: 'src/domains/datatype/Datatype.model.ts',
    },
    {
        symbols: ['IRule', 'IRuleWithPopulatedAppAndInputOutputDatatypes', 'IRuleInputControl'],
        from: 'src/domains/rule/Pipeline.model.ts',
        to: 'src/domains/rule/Rule.model.ts',
    },
]);
