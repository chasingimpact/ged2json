import { GedcomData, Individual, Family, Source, Repository } from './types';

export function gedcomToJson(gedcomContent: string): GedcomData {
  const lines = gedcomContent.split('\n').map(line => line.trim()).filter(line => line);
  
  const result: GedcomData = {
    header: {},
    individuals: [],
    families: [],
    sources: [],
    repositories: [],
  };

  let currentLevel = -1;
  let currentTag = '';
  let currentXref = '';
  let currentRecord: any = null;
  let recordType = '';
  const stack: any[] = [];

  for (const line of lines) {
    const match = line.match(/^(\d+)\s+(@[^@]+@\s+)?([A-Z_]+)(\s+(.+))?$/);
    if (!match) continue;

    const level = parseInt(match[1], 10);
    const xref = match[2] ? match[2].trim().replace(/@/g, '') : '';
    const tag = match[3];
    const value = match[5] || '';

    if (level === 0 && tag === 'HEAD') {
      recordType = 'HEADER';
      currentRecord = result.header;
      continue;
    }

    if (level === 0 && xref) {
      if (tag === 'INDI') {
        recordType = 'INDIVIDUAL';
        currentRecord = {
          id: xref,
          events: [],
          sources: [],
          notes: [],
          multimedia: [],
        };
        result.individuals.push(currentRecord);
      } else if (tag === 'FAM') {
        recordType = 'FAMILY';
        currentRecord = {
          id: xref,
          children: [],
          events: [],
          sources: [],
          notes: [],
        };
        result.families.push(currentRecord);
      } else if (tag === 'SOUR') {
        recordType = 'SOURCE';
        currentRecord = {
          id: xref,
        };
        result.sources.push(currentRecord);
      } else if (tag === 'REPO') {
        recordType = 'REPOSITORY';
        currentRecord = {
          id: xref,
        };
        result.repositories.push(currentRecord);
      }
      currentXref = xref;
      continue;
    }

    if (!currentRecord) continue;

    if (recordType === 'INDIVIDUAL') {
      if (tag === 'NAME') {
        const nameParts = value.match(/^(.+?)\s+\/(.+?)\/(.*)$/) || 
                         value.match(/^(.+?)\s+\/(.+?)\/$/) ||
                         [null, value, '', ''];
        currentRecord.name = {
          given: nameParts[1]?.trim() || '',
          surname: nameParts[2]?.trim() || '',
          suffix: nameParts[3]?.trim() || '',
          full: value,
        };
      } else if (tag === 'SEX') {
        currentRecord.gender = value as 'M' | 'F' | 'U';
      } else if (tag === 'BIRT') {
        if (!currentRecord.birth) currentRecord.birth = {};
      } else if (tag === 'DEAT') {
        if (!currentRecord.death) currentRecord.death = {};
      } else if (tag === 'DATE' && level === 2) {
        const parent = stack[stack.length - 1];
        if (parent === 'BIRT' && currentRecord.birth) {
          currentRecord.birth.date = value;
        } else if (parent === 'DEAT' && currentRecord.death) {
          currentRecord.death.date = value;
        } else if (currentRecord.events && currentRecord.events.length > 0) {
          currentRecord.events[currentRecord.events.length - 1].date = value;
        }
      } else if (tag === 'PLAC' && level === 2) {
        const parent = stack[stack.length - 1];
        if (parent === 'BIRT' && currentRecord.birth) {
          currentRecord.birth.place = value;
        } else if (parent === 'DEAT' && currentRecord.death) {
          currentRecord.death.place = value;
        } else if (currentRecord.events && currentRecord.events.length > 0) {
          currentRecord.events[currentRecord.events.length - 1].place = value;
        }
      } else if (tag === 'SOUR' && level === 1) {
        const sourceId = value.replace(/@/g, '');
        if (!currentRecord.sources) currentRecord.sources = [];
        currentRecord.sources.push(sourceId);
      } else if (tag === 'NOTE' && level === 1) {
        if (!currentRecord.notes) currentRecord.notes = [];
        currentRecord.notes.push(value);
      } else if (tag === 'OBJE' && level === 1) {
        const multimedia: any = {};
        if (!currentRecord.multimedia) currentRecord.multimedia = [];
        currentRecord.multimedia.push(multimedia);
      } else if (tag === 'FILE' && level === 2) {
        if (currentRecord.multimedia && currentRecord.multimedia.length > 0) {
          currentRecord.multimedia[currentRecord.multimedia.length - 1].file = value;
        }
      } else if (['BAPM', 'BARM', 'BASM', 'BLES', 'BURI', 'CENS', 'CHR', 'CHRA', 'CONF', 'CREM', 'EMIG', 'EVEN', 'IMMI', 'NATU', 'ORDN', 'PROB', 'RESI', 'RETI', 'WILL'].includes(tag) && level === 1) {
        if (!currentRecord.events) currentRecord.events = [];
        currentRecord.events.push({ type: tag, date: '', place: '' });
      } else if (tag === 'UUID' && level === 1) {
        currentRecord.uuid = value;
      }
    }

    if (recordType === 'FAMILY') {
      if (tag === 'HUSB') {
        currentRecord.husband = value.replace(/@/g, '');
      } else if (tag === 'WIFE') {
        currentRecord.wife = value.replace(/@/g, '');
      } else if (tag === 'CHIL') {
        if (!currentRecord.children) currentRecord.children = [];
        currentRecord.children.push(value.replace(/@/g, ''));
      } else if (tag === 'MARR') {
        if (!currentRecord.marriage) currentRecord.marriage = {};
      } else if (tag === 'DIV') {
        if (!currentRecord.divorce) currentRecord.divorce = {};
      } else if (tag === 'DATE' && level === 2) {
        const parent = stack[stack.length - 1];
        if (parent === 'MARR' && currentRecord.marriage) {
          currentRecord.marriage.date = value;
        } else if (parent === 'DIV' && currentRecord.divorce) {
          currentRecord.divorce.date = value;
        }
      } else if (tag === 'PLAC' && level === 2) {
        const parent = stack[stack.length - 1];
        if (parent === 'MARR' && currentRecord.marriage) {
          currentRecord.marriage.place = value;
        } else if (parent === 'DIV' && currentRecord.divorce) {
          currentRecord.divorce.place = value;
        }
      }
    }

    if (recordType === 'SOURCE') {
      if (tag === 'TITL') {
        currentRecord.title = value;
      } else if (tag === 'AUTH') {
        currentRecord.author = value;
      } else if (tag === 'PUBL') {
        currentRecord.publication = value;
      } else if (tag === 'REPO') {
        currentRecord.repository = value.replace(/@/g, '');
      } else if (tag === 'PAGE') {
        currentRecord.page = value;
      } else if (tag === 'TEXT') {
        currentRecord.text = value;
      } else if (tag === 'NOTE') {
        currentRecord.note = value;
      }
    }

    if (recordType === 'REPOSITORY') {
      if (tag === 'NAME') {
        currentRecord.name = value;
      } else if (tag === 'ADDR') {
        if (!currentRecord.address) currentRecord.address = {};
        currentRecord.address.street = value;
      } else if (tag === 'CITY') {
        if (!currentRecord.address) currentRecord.address = {};
        currentRecord.address.city = value;
      } else if (tag === 'STAE') {
        if (!currentRecord.address) currentRecord.address = {};
        currentRecord.address.state = value;
      } else if (tag === 'POST') {
        if (!currentRecord.address) currentRecord.address = {};
        currentRecord.address.postal = value;
      } else if (tag === 'CTRY') {
        if (!currentRecord.address) currentRecord.address = {};
        currentRecord.address.country = value;
      } else if (tag === 'NOTE') {
        currentRecord.note = value;
      }
    }

    if (level <= currentLevel) {
      while (stack.length > level) stack.pop();
    }
    stack.push(tag);
    currentLevel = level;
  }

  return result;
}

export function jsonToGedcom(data: GedcomData): string {
  const lines: string[] = [];

  lines.push('0 HEAD');
  if (data.header.gedcom?.version) {
    lines.push(`1 GEDC`);
    lines.push(`2 VERS ${data.header.gedcom.version}`);
    lines.push(`2 FORM ${data.header.gedcom.form || 'LINEAGE-LINKED'}`);
  }
  if (data.header.char) {
    lines.push(`1 CHAR ${data.header.char}`);
  }
  if (data.header.lang) {
    lines.push(`1 LANG ${data.header.lang}`);
  }
  lines.push('1 SOUR ged2json.com');
  lines.push('2 VERS 1.0.0');
  lines.push('2 NAME GEDCOM to JSON Converter');
  lines.push('1 SUBM @SUBM@');
  lines.push('0 @SUBM@ SUBM');
  lines.push('1 NAME ged2json.com');

  for (const indi of data.individuals) {
    lines.push(`0 @${indi.id}@ INDI`);
    
    if (indi.name) {
      const nameParts = [];
      if (indi.name.given) nameParts.push(indi.name.given);
      if (indi.name.surname) nameParts.push(`/${indi.name.surname}/`);
      if (indi.name.suffix) nameParts.push(indi.name.suffix);
      const nameValue = nameParts.join(' ') || indi.name.full || '';
      lines.push(`1 NAME ${nameValue}`);
      if (indi.name.given) {
        lines.push(`2 GIVN ${indi.name.given}`);
      }
      if (indi.name.surname) {
        lines.push(`2 SURN ${indi.name.surname}`);
      }
    }

    if (indi.gender) {
      lines.push(`1 SEX ${indi.gender}`);
    }

    if (indi.birth) {
      lines.push('1 BIRT');
      if (indi.birth.date) {
        lines.push(`2 DATE ${indi.birth.date}`);
      }
      if (indi.birth.place) {
        lines.push(`2 PLAC ${indi.birth.place}`);
      }
    }

    if (indi.death) {
      lines.push('1 DEAT');
      if (indi.death.date) {
        lines.push(`2 DATE ${indi.death.date}`);
      }
      if (indi.death.place) {
        lines.push(`2 PLAC ${indi.death.place}`);
      }
    }

    if (indi.events) {
      for (const event of indi.events) {
        lines.push(`1 ${event.type}`);
        if (event.date) {
          lines.push(`2 DATE ${event.date}`);
        }
        if (event.place) {
          lines.push(`2 PLAC ${event.place}`);
        }
        if (event.note) {
          lines.push(`2 NOTE ${event.note}`);
        }
      }
    }

    if (indi.sources) {
      for (const sourceId of indi.sources) {
        lines.push(`1 SOUR @${sourceId}@`);
      }
    }

    if (indi.notes) {
      for (const note of indi.notes) {
        lines.push(`1 NOTE ${note}`);
      }
    }

    if (indi.multimedia) {
      for (const media of indi.multimedia) {
        lines.push('1 OBJE');
        if (media.file) {
          lines.push(`2 FILE ${media.file}`);
        }
        if (media.format) {
          lines.push(`2 FORM ${media.format}`);
        }
        if (media.title) {
          lines.push(`2 TITL ${media.title}`);
        }
      }
    }

    if (indi.uuid) {
      lines.push(`1 UUID ${indi.uuid}`);
    }
  }

  for (const fam of data.families) {
    lines.push(`0 @${fam.id}@ FAM`);
    
    if (fam.husband) {
      lines.push(`1 HUSB @${fam.husband}@`);
    }
    if (fam.wife) {
      lines.push(`1 WIFE @${fam.wife}@`);
    }
    if (fam.children) {
      for (const child of fam.children) {
        lines.push(`1 CHIL @${child}@`);
      }
    }

    if (fam.marriage) {
      lines.push('1 MARR');
      if (fam.marriage.date) {
        lines.push(`2 DATE ${fam.marriage.date}`);
      }
      if (fam.marriage.place) {
        lines.push(`2 PLAC ${fam.marriage.place}`);
      }
      if (fam.marriage.status) {
        lines.push(`2 STAT ${fam.marriage.status}`);
      }
    }

    if (fam.divorce) {
      lines.push('1 DIV');
      if (fam.divorce.date) {
        lines.push(`2 DATE ${fam.divorce.date}`);
      }
      if (fam.divorce.place) {
        lines.push(`2 PLAC ${fam.divorce.place}`);
      }
    }

    if (fam.events) {
      for (const event of fam.events) {
        lines.push(`1 ${event.type}`);
        if (event.date) {
          lines.push(`2 DATE ${event.date}`);
        }
        if (event.place) {
          lines.push(`2 PLAC ${event.place}`);
        }
      }
    }

    if (fam.sources) {
      for (const sourceId of fam.sources) {
        lines.push(`1 SOUR @${sourceId}@`);
      }
    }

    if (fam.notes) {
      for (const note of fam.notes) {
        lines.push(`1 NOTE ${note}`);
      }
    }
  }

  for (const source of data.sources) {
    lines.push(`0 @${source.id}@ SOUR`);
    
    if (source.title) {
      lines.push(`1 TITL ${source.title}`);
    }
    if (source.author) {
      lines.push(`1 AUTH ${source.author}`);
    }
    if (source.publication) {
      lines.push(`1 PUBL ${source.publication}`);
    }
    if (source.repository) {
      lines.push(`1 REPO @${source.repository}@`);
    }
    if (source.page) {
      lines.push(`1 PAGE ${source.page}`);
    }
    if (source.text) {
      lines.push(`1 TEXT ${source.text}`);
    }
    if (source.note) {
      lines.push(`1 NOTE ${source.note}`);
    }
  }

  for (const repo of data.repositories) {
    lines.push(`0 @${repo.id}@ REPO`);
    
    if (repo.name) {
      lines.push(`1 NAME ${repo.name}`);
    }
    if (repo.address) {
      lines.push('1 ADDR');
      if (repo.address.street) {
        lines.push(`2 ADR1 ${repo.address.street}`);
      }
      if (repo.address.city) {
        lines.push(`2 CITY ${repo.address.city}`);
      }
      if (repo.address.state) {
        lines.push(`2 STAE ${repo.address.state}`);
      }
      if (repo.address.postal) {
        lines.push(`2 POST ${repo.address.postal}`);
      }
      if (repo.address.country) {
        lines.push(`2 CTRY ${repo.address.country}`);
      }
    }
    if (repo.note) {
      lines.push(`1 NOTE ${repo.note}`);
    }
  }

  lines.push('0 TRLR');
  return lines.join('\n');
}

