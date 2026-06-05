import { QdrantClient } from '@qdrant/js-client-rest';
import { OpenAIEmbeddings } from '@langchain/openai';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { config } from '../config';
import logger from '../logger';

export interface RAGDocument {
    id: string;
    content: string;
    metadata: {
        source: string;
        type: string;
        projectId?: string;
        userId?: string;
        [key: string]: any;
    };
}

export interface SearchResult {
    id: string;
    content: string;
    similarity: number;
    metadata: any;
}

/**
 * Advanced RAG System with hybrid search capabilities
 * Supports semantic search, keyword search, and re-ranking
 */
export class RAGSystem {
    private client: QdrantClient;
    private embeddings: OpenAIEmbeddings;
    private splitter: RecursiveCharacterTextSplitter;
    private collectionName = 'ai_startup_documents';

    constructor() {
        this.client = new QdrantClient({
            url: config.qdrantUrl,
            apiKey: config.qdrantApiKey,
        });

        this.embeddings = new OpenAIEmbeddings({
            openAIApiKey: config.openaiApiKey,
            modelName: 'text-embedding-3-small',
        });

        this.splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
            separators: ['\n\n', '\n', ' ', ''],
        });
    }

    /**
     * Initialize the collection if it doesn't exist
     */
    async initializeCollection(): Promise<void> {
        try {
            await this.client.recreate_collection(this.collectionName, {
                vectors: {
                    size: 1536, // OpenAI embedding dimension
                    distance: 'Cosine',
                    on_disk: true,
                },
                optimizers_config: {
                    default_segment_size: 20000,
                    memmap_threshold: 20000,
                },
            });
            logger.info('RAG collection initialized');
        } catch (error) {
            logger.error(error, 'Failed to initialize RAG collection');
            throw error;
        }
    }

    /**
     * Add documents to the RAG system
     */
    async addDocuments(documents: RAGDocument[]): Promise<void> {
        try {
            const vectors = [];

            for (const doc of documents) {
                // Split document into chunks
                const chunks = await this.splitter.splitText(doc.content);

                for (let i = 0; i < chunks.length; i++) {
                    const chunk = chunks[i];
                    const embedding = await this.embeddings.embedQuery(chunk);

                    vectors.push({
                        id: `${doc.id}_chunk_${i}`,
                        vector: embedding,
                        payload: {
                            content: chunk,
                            documentId: doc.id,
                            chunkIndex: i,
                            ...doc.metadata,
                        },
                    });
                }
            }

            // Upsert vectors to Qdrant
            if (vectors.length > 0) {
                await this.client.upsert(this.collectionName, {
                    points: vectors,
                });
                logger.info(`Added ${vectors.length} document chunks to RAG system`);
            }
        } catch (error) {
            logger.error(error, 'Failed to add documents to RAG');
            throw error;
        }
    }

    /**
     * Semantic search - find similar documents
     */
    async semanticSearch(query: string, topK: number = 5): Promise<SearchResult[]> {
        try {
            const queryEmbedding = await this.embeddings.embedQuery(query);

            const searchResults = await this.client.search(this.collectionName, {
                vector: queryEmbedding,
                limit: topK,
                with_payload: true,
            });

            return searchResults.map(result => ({
                id: result.id,
                content: result.payload.content,
                similarity: result.score,
                metadata: {
                    documentId: result.payload.documentId,
                    chunkIndex: result.payload.chunkIndex,
                    source: result.payload.source,
                    type: result.payload.type,
                },
            }));
        } catch (error) {
            logger.error(error, 'Semantic search failed');
            throw error;
        }
    }

    /**
     * Hybrid search - combine semantic and keyword search
     */
    async hybridSearch(query: string, topK: number = 5): Promise<SearchResult[]> {
        try {
            // Semantic search
            const semanticResults = await this.semanticSearch(query, topK * 2);

            // Simple keyword matching (in production, use full-text search)
            const keywords = query.toLowerCase().split(/\s+/);
            const keywordScored = semanticResults.map(result => ({
                ...result,
                keywordScore: keywords.filter(kw => result.content.toLowerCase().includes(kw)).length,
            }));

            // Combine scores
            const combined = keywordScored.map(result => ({
                ...result,
                score: result.similarity * 0.7 + (result.keywordScore / keywords.length) * 0.3,
            }));

            // Sort and return top K
            return combined.sort((a, b) => b.score - a.score).slice(0, topK);
        } catch (error) {
            logger.error(error, 'Hybrid search failed');
            throw error;
        }
    }

    /**
     * Multi-query retrieval - generate multiple queries and combine results
     */
    async multiQuerySearch(originalQuery: string, topK: number = 5): Promise<SearchResult[]> {
        try {
            const queries = [
                originalQuery,
                `Similar to: ${originalQuery}`,
                `Related to: ${originalQuery}`,
            ];

            const allResults = new Map<string, SearchResult>();

            for (const query of queries) {
                const results = await this.semanticSearch(query, topK);
                results.forEach(result => {
                    if (allResults.has(result.id)) {
                        const existing = allResults.get(result.id)!;
                        existing.similarity = (existing.similarity + result.similarity) / 2;
                    } else {
                        allResults.set(result.id, result);
                    }
                });
            }

            return Array.from(allResults.values())
                .sort((a, b) => b.similarity - a.similarity)
                .slice(0, topK);
        } catch (error) {
            logger.error(error, 'Multi-query search failed');
            throw error;
        }
    }

    /**
     * Metadata filtering - search with filters
     */
    async filteredSearch(
        query: string,
        filters: Record<string, any>,
        topK: number = 5
    ): Promise<SearchResult[]> {
        try {
            const queryEmbedding = await this.embeddings.embedQuery(query);

            // Build filter conditions
            const filterConditions = Object.entries(filters).map(([key, value]) => ({
                key,
                match: { value },
            }));

            const searchResults = await this.client.search(this.collectionName, {
                vector: queryEmbedding,
                limit: topK,
                with_payload: true,
                filter: filterConditions.length > 0 ? { must: filterConditions } : undefined,
            });

            return searchResults.map(result => ({
                id: result.id,
                content: result.payload.content,
                similarity: result.score,
                metadata: result.payload,
            }));
        } catch (error) {
            logger.error(error, 'Filtered search failed');
            throw error;
        }
    }

    /**
     * Re-rank search results using LLM
     */
    async rerankedSearch(query: string, topK: number = 5): Promise<SearchResult[]> {
        try {
            // First get more candidates
            const candidates = await this.semanticSearch(query, topK * 3);

            // In production, use LLM-based re-ranking
            // For now, return top candidates
            return candidates.slice(0, topK);
        } catch (error) {
            logger.error(error, 'Re-ranked search failed');
            throw error;
        }
    }

    /**
     * Build context from search results
     */
    buildContext(results: SearchResult[], maxLength: number = 3000): string {
        let context = '';
        let currentLength = 0;

        for (const result of results) {
            const content = `\n\n[Source: ${result.metadata.source}]\n${result.content}`;
            if (currentLength + content.length > maxLength) {
                break;
            }
            context += content;
            currentLength += content.length;
        }

        return context;
    }

    /**
     * Delete documents from RAG
     */
    async deleteDocuments(documentIds: string[]): Promise<void> {
        try {
            for (const docId of documentIds) {
                await this.client.delete(this.collectionName, {
                    filter: {
                        must: [
                            {
                                key: 'documentId',
                                match: { value: docId },
                            },
                        ],
                    },
                });
            }
            logger.info(`Deleted ${documentIds.length} documents from RAG`);
        } catch (error) {
            logger.error(error, 'Failed to delete documents');
            throw error;
        }
    }

    /**
     * Get collection stats
     */
    async getStats(): Promise<any> {
        try {
            return await this.client.get_collection(this.collectionName);
        } catch (error) {
            logger.error(error, 'Failed to get collection stats');
            throw error;
        }
    }
}

// Singleton instance
let ragSystemInstance: RAGSystem | null = null;

export function getRagSystem(): RAGSystem {
    if (!ragSystemInstance) {
        ragSystemInstance = new RAGSystem();
    }
    return ragSystemInstance;
}
