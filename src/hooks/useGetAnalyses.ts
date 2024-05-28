export interface IAnalysis {
    id: string;
    name: string;
    description: string;
    status: 'STOPPED' | 'STARTED' | 'RUNNING' | 'ERROR';
    statusString?: string;
    create_date: string;
}

const mockAnalyses: IAnalysis[] = [
    {
        id: 'eqwrgno3q490g3qw4890n',
        name: 'Testing testing',
        description: 'this is a test analysis',
        status: 'STARTED',
        create_date: '2024-02-06T14:36:01.608Z',
        statusString: 'Starting up',
    },
    {
        id: '23938fh2389hfb398gh',
        name: 'Python3',
        description: '',
        status: 'RUNNING',
        create_date: '2020-02-07T14:36:01.608Z',
        statusString: 'Currently running',
    },
    {
        id: '78934789y34892h9gh3',
        name: 'Python3 (1)',
        description: '',
        status: 'ERROR',
        create_date: '2020-02-08T14:36:01.608Z',
        statusString: 'Failed: ReferenceError: cache__app is not defined',
    },
    {
        id: '29138fh2389hfb398gh',
        name: 'My analysis',
        description: 'My test analysis',
        status: 'STOPPED',
        create_date: '2020-02-05T14:36:01.608Z',
        statusString: 'Cleanly stopped by user',
    },
];

function useGetAnalyses() {
    return mockAnalyses;
}

export default useGetAnalyses;
