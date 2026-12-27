import type { Database } from '@/integrations/supabase/types';
export type Match = Database['public']['Tables']['matches']['Row'];
export type Ball = Database['public']['Tables']['balls']['Row'];
export const buckets = ['0-5', '6-10', '11+'] as const;
export type Bucket = typeof buckets[number];
export function overs(balls: number) { return `${Math.floor(balls / 6)}.${balls % 6}`; }
export function runRate(runs: number, balls: number) { return balls ? (runs * 6 / balls).toFixed(2) : '0.00'; }
export function bucketFor(runs: number): Bucket { return runs <= 5 ? '0-5' : runs <= 10 ? '6-10' : '11+'; }
export function predictionPoints(prediction: Bucket, runs: number) { const distance = Math.abs(buckets.indexOf(prediction) - buckets.indexOf(bucketFor(runs))); return distance === 0 ? 10 : distance === 1 ? 3 : 0; }
export function upcomingOver(legalBalls: number) { return Math.floor(legalBalls / 6) + (legalBalls % 6 === 0 ? 1 : 2); }
export function mergeBalls(existing: Ball[], incoming: Ball[]) { return Array.from(new Map([...existing, ...incoming].map(b => [b.seq, b])).values()).sort((a,b) => a.seq - b.seq); }
