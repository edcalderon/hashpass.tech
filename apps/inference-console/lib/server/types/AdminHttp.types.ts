import type { NextResponse } from 'next/server';
import type { InferenceSession } from './Auth.types';

export type AdminRequestResult = { session: InferenceSession } | { response: NextResponse };
