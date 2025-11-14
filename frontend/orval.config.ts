import dotenv from 'dotenv';
dotenv.config();

const config = {
    main: {
        input: process.env.OPENAPI_URL,
        output: {
            mode: 'tags',
            target: './src/api/client.ts',
            client: 'axios',
            prettier: false,
            clean: true,
            mock: false,
            override: {
                mutator: {
                    path: './src/utils/axios/mutator.ts',
                    name: 'customInstance',
                },
            },
        },
    },
};

export default config;
