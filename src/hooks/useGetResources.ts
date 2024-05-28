const mockResourcesRes = {
    resources: [
        {
            _id: '5df95630cc67237c37bce485',
            active: false,
            name: 'Stampede2(skx) @ TACC/UT - Skylake',
            avatar: 'https://portal.tacc.utexas.edu/documents/10157/1475729/S2_with_paintjob.jpg/3729b4fb-4fe8-4130-aec5-d95b1852a84b?t=1501774382263',
            config: {
                desc: 'Stampede2/SKX hosts 1,736 SKX compute nodes. Each node comes with 48 cores (Intel Xeon Platinum 8160 "Skylake" - 1.4 to 3.7Ghz), and 192GB of memory. https://www.tacc.utexas.edu/systems/stampede2 ',
                hostname: 'stampede2.tacc.utexas.edu',
            },
            user_id: '1',
            status: 'ok',
            _canedit: true,
        },
        {
            _id: '5e309300e017b06c99948e0a',
            active: false,
            name: 'stampede2(knl) @ TACC/UT',
            avatar: 'https://portal.tacc.utexas.edu/documents/10157/1475729/S2_with_paintjob.jpg/3729b4fb-4fe8-4130-aec5-d95b1852a84b?t=1501774382263',
            config: {
                desc: 'Stampede2 hosts 4,200 KNL compute nodes with Intel Xeon Phi 7250 "Knights Landing" CPUs (68 cores x 4 threads - 1.4GHz) with 96GB of RAM.  https://www.tacc.utexas.edu/systems/stampede2 ',
                hostname: 'stampede2.tacc.utexas.edu',
            },
            user_id: '1',
            status: 'ok',
            _canedit: true,
        },
        {
            _id: '6022ea9f8b3974517723692e',
            active: false,
            name: 'Bridges2 @ PSC (RM-Shared)',
            avatar: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtO0zrZT0GNl5jtGDYgmhksIr7muAfFHzMiQ&usqp=CAU',
            config: {
                desc: "User Guide: https://www.psc.edu/resources/bridges-2/user-guide/\n\ndata.bridges2.psc.edu doesn't allow sftp (yet?) I am not sure if I should be using bridges2.psc.xsede.org or bridges2.psc.edu\n",
                hostname: 'bridges2.psc.edu',
            },
            user_id: '1',
            status: 'ok',
            _canedit: true,
        },
        {
            _id: '62e4a2654a710d5a15a6d50d',
            active: true,
            name: 'slurm24',
            avatar: '',
            config: {
                desc: "Brainlife's dedicated slurm cluster running on Jetstream2.",
                hostname: 'slurm24.brainlife.io',
            },
            user_id: '1',
            status: 'ok',
            _canedit: true,
        },
        {
            _id: '637676756408745da79f04b4',
            active: true,
            name: 'Lonestar6 @ TACC/UT',
            avatar: 'https://portal.tacc.utexas.edu/documents/10157/2038620/Lonestar6+-+1/321b075b-1c4e-4478-bd9a-b20ae6cb651a?t=1634257752000',
            config: {
                desc: 'Lonestar6 hosts 560 compute nodes with 2x AMD EPYC 7763 64-Core Processor ("Milan") CPUs (128 cores x 1 thread - 2.45 GHz) with 256 GB of RAM.  https://portal.tacc.utexas.edu/user-guides/lonestar6',
                hostname: 'ls6.tacc.utexas.edu',
            },
            user_id: '16',
            status: 'ok',
            _canedit: true,
        },
        {
            _id: '6376984b6408745da7a12e04',
            active: false,
            name: 'Frontera @ TACC/UT (normal queue)',
            avatar: 'https://frontera-portal.tacc.utexas.edu/user-guide/img/img-fronteraracks.png',
            config: {
                desc: 'NORMAL QUEUE REQUIRES AT LEAST 3 NODES REQUESTED\nFrontera hosts 8,368 Intel Xeon Platinum 8280 ("Cascade Lake") CPUs (56 cores on 2 sockets / 1 thread - 2.7GHz).  https://frontera-portal.tacc.utexas.edu/user-guide/',
                hostname: 'frontera.tacc.utexas.edu',
            },
            user_id: '16',
            status: 'ok',
            _canedit: true,
        },
    ],
    count: 6,
};

export interface IResource {
    _id: string;
    active: boolean;
    name: string;
    avatar: string;
    config: {
        desc: string;
        hostname: string;
    };
    user_id: string;
    status: string;
    _canedit: boolean;
}

function useGetResources() {
    return mockResourcesRes;
}

export default useGetResources;
