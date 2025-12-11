export interface Individual {
  id: string;
  name?: {
    given?: string;
    surname?: string;
    prefix?: string;
    suffix?: string;
    full?: string;
  };
  gender?: 'M' | 'F' | 'U';
  birth?: {
    date?: string;
    place?: string;
  };
  death?: {
    date?: string;
    place?: string;
  };
  events?: Array<{
    type: string;
    date?: string;
    place?: string;
    note?: string;
  }>;
  sources?: string[];
  notes?: string[];
  multimedia?: Array<{
    file?: string;
    format?: string;
    title?: string;
  }>;
  uuid?: string;
}

export interface Family {
  id: string;
  husband?: string;
  wife?: string;
  children?: string[];
  marriage?: {
    date?: string;
    place?: string;
    status?: string;
  };
  divorce?: {
    date?: string;
    place?: string;
  };
  events?: Array<{
    type: string;
    date?: string;
    place?: string;
  }>;
  sources?: string[];
  notes?: string[];
}

export interface Source {
  id: string;
  title?: string;
  author?: string;
  publication?: string;
  repository?: string;
  page?: string;
  note?: string;
  text?: string;
}

export interface Repository {
  id: string;
  name?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postal?: string;
    country?: string;
  };
  note?: string;
}

export interface GedcomData {
  header: {
    source?: string;
    gedcom?: {
      version?: string;
      form?: string;
    };
    char?: string;
    lang?: string;
    submission?: string;
    file?: string;
  };
  individuals: Individual[];
  families: Family[];
  sources: Source[];
  repositories: Repository[];
}

export interface ConversionResult {
  success: boolean;
  treeUrl?: string;
  jsonUrl?: string;
  gedUrl?: string;
  deleteIn?: string;
  error?: string;
  fileId?: string;
}

