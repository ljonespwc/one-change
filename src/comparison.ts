import type { CSSProperties } from 'react';

export type Crop = { x: number; y: number; zoom: number; width: number; height: number };
export type Framing = { ratio: number; original: Crop; edited: Crop };
export type Comparison = {
  id: string; name: string; change: string; description: string; context?: string; image: string;
  counts: number[]; total: number; myVote: number | null;
  originalImage?: string; editedImage?: string; framing?: Framing;
  feedLimit?: number; inFeed?: boolean;
  isOwner?: boolean; status?: 'live' | 'retired'; moderationStatus?: 'visible'|'removed'; createdAt?: string;
};
export type Participation = { votesGiven:number; opinionCounts:number[]; unlocked:boolean; availableExtensions:number; activeLook:{id:string;feedLimit:number;total:number}|null };
export type Library = { postingEnabled?: boolean; comparisons: Comparison[]; monthlyLimit: number; monthlyUsed: number; dailyUsed: number; dailyLimit:number; monthlyResetsAt:string; nextPostAt:string|null; participation:Participation };
export function cropStyle(crop: Crop, ratio: number): CSSProperties {
  const imageRatio = crop.width / crop.height;
  const w = Math.max(1, imageRatio / ratio) * crop.zoom;
  const h = Math.max(1, ratio / imageRatio) * crop.zoom;
  return { width: `${w * 100}%`, height: `${h * 100}%`, left: `${(1 - w) * crop.x * 100}%`, top: `${(1 - h) * crop.y * 100}%` };
}
export const responseLabels = ["Don't do it!", 'Hmm, not quite', 'Maybe, maybe not', 'Sure, looks good', 'Go for it!'];
export class RequestError extends Error {
  status:number;
  constructor(message:string,status:number){super(message);this.name='RequestError';this.status=status;}
}
export async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json() as { error?: unknown }; 
  if (!response.ok) throw new RequestError(typeof data.error === 'string' ? data.error : 'That didn’t go through. Please try again.',response.status);
  return data as T;
}
