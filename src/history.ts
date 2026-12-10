import { Redis } from '@upstash/redis';
import { waitUntil } from '@vercel/functions';

export interface RequestLog {
    id: string;
    time: number;
    method: string;
    status: number;
    path: string;
}

const KEY = 'kuroneko:requests';
const LIMIT = 50;

const redis =
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
        ? Redis.fromEnv()
        : null;

const memory: RequestLog[] = [];

export const pushRequest = (entry: Omit<RequestLog, 'id' | 'time'>) => {
    const log: RequestLog = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
        time: Date.now(),
        ...entry
    };

    if (!redis) {
        memory.unshift(log);
        if (memory.length > LIMIT) memory.pop();
        return;
    }

    const task = redis
        .pipeline()
        .lpush(KEY, log)
        .ltrim(KEY, 0, LIMIT - 1)
        .exec()
        .catch((error) => console.error('[History] Redis error:', error));

    waitUntil(task);
};

export const getRequests = async (): Promise<RequestLog[]> => {
    if (!redis) return [...memory];

    try {
        return await redis.lrange<RequestLog>(KEY, 0, LIMIT - 1);
    } catch (error) {
        console.error('[History] Redis error:', error);
        return [...memory];
    }
};