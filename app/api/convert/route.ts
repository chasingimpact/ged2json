import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rate-limit';
import { saveFile, saveConvertedFiles, getTimeUntilDeletion, getFileMetadata } from '@/lib/storage';
import { gedcomToJson, jsonToGedcom } from '@/lib/parser';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const rateLimit = checkRateLimit(request);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Rate limit exceeded. Maximum 100 conversions per day.',
          resetTime: rateLimit.resetTime,
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const direction = formData.get('direction') as string;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!direction || !['ged-to-json', 'json-to-ged'].includes(direction)) {
      return NextResponse.json(
        { success: false, error: 'Invalid direction. Must be "ged-to-json" or "json-to-ged"' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const fileContent = buffer.toString('utf-8');

    const fileId = saveFile(buffer, file.name, direction as 'ged-to-json' | 'json-to-ged');

    let jsonContent: string | undefined;
    let gedcomContent: string | undefined;

    try {
      if (direction === 'ged-to-json') {
        const jsonData = gedcomToJson(fileContent);
        jsonContent = JSON.stringify(jsonData, null, 2);
        saveConvertedFiles(fileId, jsonContent);
      } else {
        const jsonData = JSON.parse(fileContent);
        jsonContent = JSON.stringify(jsonData, null, 2);
        gedcomContent = jsonToGedcom(jsonData);
        saveConvertedFiles(fileId, jsonContent, gedcomContent);
      }
    } catch (error: any) {
      return NextResponse.json(
        {
          success: false,
          error: `Conversion failed: ${error.message || 'Invalid file format'}`,
        },
        { status: 400 }
      );
    }

    const timeRemaining = getTimeUntilDeletion(fileId);
    const metadata = getFileMetadata(fileId);
    const uploadedAt = metadata?.uploadedAt || Date.now();

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const treeUrl = `${baseUrl}/api/download/${fileId}/tree`;
    const jsonUrl = direction === 'ged-to-json' 
      ? `${baseUrl}/api/download/${fileId}/json`
      : undefined;
    const gedUrl = direction === 'json-to-ged'
      ? `${baseUrl}/api/download/${fileId}/ged`
      : undefined;

    return NextResponse.json({
      success: true,
      fileId,
      treeUrl,
      jsonUrl,
      gedUrl,
      uploadedAt,
      deleteIn: `${Math.floor(timeRemaining / 60000)}:${Math.floor((timeRemaining % 60000) / 1000).toString().padStart(2, '0')}`,
      remaining: rateLimit.remaining,
    });
  } catch (error: any) {
    console.error('Conversion error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Internal server error',
      },
      { status: 500 }
    );
  }
}

