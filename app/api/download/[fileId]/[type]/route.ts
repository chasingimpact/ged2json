import { NextRequest, NextResponse } from 'next/server';
import { getFile, getFileMetadata } from '@/lib/storage';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  { params }: { params: { fileId: string; type: string } }
) {
  try {
    const { fileId, type } = params;

    if (!fileId || !type) {
      return NextResponse.json(
        { error: 'Missing fileId or type' },
        { status: 400 }
      );
    }

    const metadata = getFileMetadata(fileId);
    if (!metadata) {
      return NextResponse.json(
        { error: 'File not found or expired' },
        { status: 404 }
      );
    }

    let filename: string;
    let content: Buffer | null;

    if (type === 'json') {
      filename = 'converted.json';
      content = getFile(fileId, filename);
      if (!content) {
        return NextResponse.json(
          { error: 'JSON file not found' },
          { status: 404 }
        );
      }
      return new NextResponse(content.toString('utf-8'), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="converted.json"`,
        },
      });
    } else if (type === 'ged') {
      filename = 'converted.ged';
      content = getFile(fileId, filename);
      if (!content) {
        return NextResponse.json(
          { error: 'GEDCOM file not found' },
          { status: 404 }
        );
      }
      return new NextResponse(content.toString('utf-8'), {
        headers: {
          'Content-Type': 'text/plain',
          'Content-Disposition': `attachment; filename="converted.ged"`,
        },
      });
    } else if (type === 'tree') {
      const jsonFile = getFile(fileId, 'converted.json');
      const originalGed = getFile(fileId, 'original.ged');
      
      if (jsonFile) {
        return new NextResponse(jsonFile.toString('utf-8'), {
          headers: {
            'Content-Type': 'application/json',
          },
        });
      } else if (originalGed) {
        return new NextResponse(originalGed.toString('utf-8'), {
          headers: {
            'Content-Type': 'text/plain',
          },
        });
      } else {
        return NextResponse.json(
          { error: 'Tree data not found' },
          { status: 404 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Invalid file type' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Download error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

