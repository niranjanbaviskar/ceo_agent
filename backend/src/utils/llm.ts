import { ChatOpenAI } from '@langchain/openai';
import { config } from '../config';

export const createLLMClient = (model: string = 'gpt-4') => {
    return new ChatOpenAI({
        apiKey: config.openaiApiKey,
        model,
        temperature: 0.7,
        maxTokens: 4096,
    });
};

export const createHighPrecisionLLM = () => {
    return new ChatOpenAI({
        apiKey: config.openaiApiKey,
        model: 'gpt-4',
        temperature: 0.2,
        maxTokens: 2048,
    });
};

export const createCreativeLLM = () => {
    return new ChatOpenAI({
        apiKey: config.openaiApiKey,
        model: 'gpt-4',
        temperature: 0.9,
        maxTokens: 4096,
    });
};
