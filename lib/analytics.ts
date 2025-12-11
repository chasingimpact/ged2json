import { GedcomData, Individual, Family } from './types';

export interface GenealogyAnalytics {
  overview: {
    totalIndividuals: number;
    totalFamilies: number;
    totalSources: number;
    totalRepositories: number;
  };
  demographics: {
    maleCount: number;
    femaleCount: number;
    unknownGenderCount: number;
    averageLifespan: number;
    longestLived: {
      name: string;
      age: number;
    } | null;
    oldestBirthYear: number | null;
    newestDeathYear: number | null;
    dateRange: string;
  };
  familyStats: {
    averageChildrenPerFamily: number;
    largestFamily: {
      familyId: string;
      childrenCount: number;
    } | null;
    totalMarriages: number;
    totalDivorces: number;
  };
  surnames: {
    mostCommon: Array<{ surname: string; count: number }>;
    uniqueCount: number;
  };
  geography: {
    uniquePlaces: number;
    mostCommonPlace: string | null;
    places: Array<{ place: string; count: number }>;
  };
  generations: {
    estimatedGenerations: number;
    oldestGeneration: number | null;
  };
  completeness: {
    individualsWithBirthDate: number;
    individualsWithDeathDate: number;
    individualsWithBirthPlace: number;
    individualsWithDeathPlace: number;
    individualsWithSources: number;
    completenessScore: number;
  };
}

function parseYear(dateStr: string | undefined): number | null {
  if (!dateStr) return null;
  const yearMatch = dateStr.match(/\b(1[0-9]{3}|2[0-9]{3})\b/);
  return yearMatch ? parseInt(yearMatch[1], 10) : null;
}

function calculateAge(birthDate: string | undefined, deathDate: string | undefined): number | null {
  const birthYear = parseYear(birthDate);
  const deathYear = parseYear(deathDate);
  if (birthYear && deathYear) {
    return deathYear - birthYear;
  }
  return null;
}

export function calculateAnalytics(data: GedcomData): GenealogyAnalytics {
  const individuals = data.individuals || [];
  const families = data.families || [];
  const sources = data.sources || [];

  const overview = {
    totalIndividuals: individuals.length,
    totalFamilies: families.length,
    totalSources: sources.length,
    totalRepositories: data.repositories?.length || 0,
  };

  const maleCount = individuals.filter(i => i.gender === 'M').length;
  const femaleCount = individuals.filter(i => i.gender === 'F').length;
  const unknownGenderCount = individuals.filter(i => !i.gender || i.gender === 'U').length;

  const lifespans: number[] = [];
  let longestLived: { name: string; age: number } | null = null;

  individuals.forEach(indi => {
    const age = calculateAge(indi.birth?.date, indi.death?.date);
    if (age !== null && age > 0) {
      lifespans.push(age);
      const name = indi.name?.full || `${indi.name?.given || ''} ${indi.name?.surname || ''}`.trim() || indi.id;
      if (!longestLived || age > longestLived.age) {
        longestLived = { name, age };
      }
    }
  });

  const averageLifespan = lifespans.length > 0
    ? Math.round(lifespans.reduce((a, b) => a + b, 0) / lifespans.length)
    : 0;

  const birthYears = individuals
    .map(i => parseYear(i.birth?.date))
    .filter((y): y is number => y !== null);
  const deathYears = individuals
    .map(i => parseYear(i.death?.date))
    .filter((y): y is number => y !== null);

  const oldestBirthYear = birthYears.length > 0 ? Math.min(...birthYears) : null;
  const newestDeathYear = deathYears.length > 0 ? Math.max(...deathYears) : null;

  const dateRange = oldestBirthYear && newestDeathYear
    ? `${oldestBirthYear} - ${newestDeathYear}`
    : oldestBirthYear
    ? `From ${oldestBirthYear}`
    : newestDeathYear
    ? `Until ${newestDeathYear}`
    : 'Unknown';

  const familiesWithChildren = families.filter(f => f.children && f.children.length > 0);
  const totalChildren = families.reduce((sum, f) => sum + (f.children?.length || 0), 0);
  const averageChildrenPerFamily = familiesWithChildren.length > 0
    ? Math.round((totalChildren / familiesWithChildren.length) * 10) / 10
    : 0;

  let largestFamily: { familyId: string; childrenCount: number } | null = null;
  families.forEach(fam => {
    const childCount = fam.children?.length || 0;
    if (!largestFamily || childCount > largestFamily.childrenCount) {
      largestFamily = { familyId: fam.id, childrenCount: childCount };
    }
  });

  const totalMarriages = families.filter(f => f.marriage).length;
  const totalDivorces = families.filter(f => f.divorce).length;

  const surnameMap = new Map<string, number>();
  individuals.forEach(indi => {
    const surname = indi.name?.surname?.trim();
    if (surname) {
      surnameMap.set(surname, (surnameMap.get(surname) || 0) + 1);
    }
  });

  const mostCommonSurnames = Array.from(surnameMap.entries())
    .map(([surname, count]) => ({ surname, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const placeMap = new Map<string, number>();
  individuals.forEach(indi => {
    if (indi.birth?.place) {
      const place = indi.birth.place.trim();
      placeMap.set(place, (placeMap.get(place) || 0) + 1);
    }
    if (indi.death?.place) {
      const place = indi.death.place.trim();
      placeMap.set(place, (placeMap.get(place) || 0) + 1);
    }
    if (indi.events) {
      indi.events.forEach(event => {
        if (event.place) {
          const place = event.place.trim();
          placeMap.set(place, (placeMap.get(place) || 0) + 1);
        }
      });
    }
  });

  const places = Array.from(placeMap.entries())
    .map(([place, count]) => ({ place, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const mostCommonPlace = places.length > 0 ? places[0].place : null;

  const estimatedGenerations = oldestBirthYear && newestDeathYear
    ? Math.ceil((newestDeathYear - oldestBirthYear) / 30)
    : 0;

  const individualsWithBirthDate = individuals.filter(i => i.birth?.date).length;
  const individualsWithDeathDate = individuals.filter(i => i.death?.date).length;
  const individualsWithBirthPlace = individuals.filter(i => i.birth?.place).length;
  const individualsWithDeathPlace = individuals.filter(i => i.death?.place).length;
  const individualsWithSources = individuals.filter(i => i.sources && i.sources.length > 0).length;

  const completenessScore = individuals.length > 0
    ? Math.round((
        (individualsWithBirthDate / individuals.length) * 0.25 +
        (individualsWithDeathDate / individuals.length) * 0.25 +
        (individualsWithBirthPlace / individuals.length) * 0.15 +
        (individualsWithDeathPlace / individuals.length) * 0.15 +
        (individualsWithSources / individuals.length) * 0.20
      ) * 100)
    : 0;

  return {
    overview,
    demographics: {
      maleCount,
      femaleCount,
      unknownGenderCount,
      averageLifespan,
      longestLived,
      oldestBirthYear,
      newestDeathYear,
      dateRange,
    },
    familyStats: {
      averageChildrenPerFamily,
      largestFamily,
      totalMarriages,
      totalDivorces,
    },
    surnames: {
      mostCommon: mostCommonSurnames,
      uniqueCount: surnameMap.size,
    },
    geography: {
      uniquePlaces: placeMap.size,
      mostCommonPlace,
      places,
    },
    generations: {
      estimatedGenerations,
      oldestGeneration: oldestBirthYear,
    },
    completeness: {
      individualsWithBirthDate,
      individualsWithDeathDate,
      individualsWithBirthPlace,
      individualsWithDeathPlace,
      individualsWithSources,
      completenessScore,
    },
  };
}

