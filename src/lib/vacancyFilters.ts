import { categoriesByTab } from '@/data/industries';
import { Job } from '@/types/job';

export interface VacancyFiltersState {
  keyword: string;
  location: string;
  jobType: string;
  filter: string;
  category: string;
}

export const DEFAULT_VACANCY_FILTERS: VacancyFiltersState = {
  keyword: '',
  location: '',
  jobType: '',
  filter: '',
  category: '',
};

const INDUSTRY_CATEGORY_PATTERNS: Record<string, RegExp> = {
  'it-software': /\b(it|software|tech|developer|devops|cloud|cyber|qa|engineer|stack|frontend|backend|data|scrum|agile)\b/i,
  'finance-banking': /\b(finance|financial|banking|bank|audit|accounting|accountant|risk|tax|treasury)\b/i,
  engineering: /\b(engineering|engineer|mechanical|electrical|civil|hardware|manufacturing|technical|embedded)\b/i,
  healthcare: /\b(healthcare|health|medical|clinical|pharma|pharmaceutical|nurse|nursing|care|hospital|biotech|life sciences)\b/i,
  'sales-marketing': /\b(sales|marketing|growth|seo|content|brand|account manager|business development|commercial)\b/i,
  'hr-recruitment': /\b(hr|human resources|recruitment|recruiter|talent|people|staffing)\b/i,
  'legal-compliance': /\b(legal|compliance|counsel|lawyer|regulatory|privacy|gdpr|governance)\b/i,
};

const EXTRA_CATEGORY_PATTERNS: Record<string, RegExp> = {
  'software-dev': /\b(software|developer|frontend|backend|fullstack|full-stack|devops|mobile|engineer|programming)\b/i,
  'product-mgmt': /\b(product|design|ux|ui|figma|product manager|product owner)\b/i,
  'data-ai': /\b(data|ai|ml|machine learning|analytics|scientist|bi|sql|python)\b/i,
  operations: /\b(operations|supply chain|logistics|procurement|project manager|ops)\b/i,
  'talent-hr': /\b(talent|hr|human resources|recruitment|recruiter|people)\b/i,
  'finance-ops': /\b(finance|accounting|accountant|controller|payroll|treasury|audit|financial)\b/i,
  'clinical-care': /\b(clinical|health|healthcare|medical|care|nurse|nursing|hospital|patient)\b/i,
  consulting: /\b(consulting|consultant|advisory|strategy|strategist)\b/i,
  executive: /\b(executive|director|vp|vice president|head of|chief|cto|cfo|ceo|coo|lead)\b/i,
  internships: /\b(intern|internship|graduate|trainee|junior|starter)\b/i,
};

const CATEGORY_TITLE_MAP: Record<string, string> = Object.values(categoriesByTab)
  .flat()
  .reduce<Record<string, string>>((acc, item) => {
    acc[item.id] = item.title;
    return acc;
  }, {});

export function getCategoryLabel(categoryId: string): string {
  if (!categoryId) return '';
  return CATEGORY_TITLE_MAP[categoryId] || categoryId;
}

function getJobSearchableText(job: Job): string {
  return [
    job.title,
    job.industry,
    job.branche,
    job.role,
    Array.isArray(job.skills) ? job.skills.join(' ') : '',
    job.description,
  ]
    .filter(Boolean)
    .join(' ');
}

export function matchesCategory(job: Job, categoryId: string): boolean {
  if (!categoryId) return true;
  const normalized = categoryId.toLowerCase();
  const typeText = (job.type || '').toLowerCase();
  const locText = [job.location, job.country, job.city].filter(Boolean).join(' ').toLowerCase();
  const fullText = getJobSearchableText(job);

  if (normalized === 'remote-global' || normalized === 'remote') {
    return typeText.includes('remote') || locText.includes('remote') || /\bremote\b/i.test(job.title);
  }
  if (normalized === 'hybrid') {
    return /\bhybrid\b/i.test(fullText) || /\bhybrid\b/i.test(locText);
  }
  if (normalized === 'full-time') {
    return typeText.includes('full');
  }
  if (normalized === 'permanent') {
    return typeText.includes('permanent') || typeText.includes('full');
  }
  if (normalized === 'contract') {
    return typeText.includes('contract') || typeText.includes('interim') || typeText.includes('freelance');
  }
  if (normalized === 'part-time') {
    return typeText.includes('part');
  }
  if (normalized === 'others') {
    return !Object.values(INDUSTRY_CATEGORY_PATTERNS).some((pattern) => pattern.test(fullText));
  }

  const pattern = INDUSTRY_CATEGORY_PATTERNS[normalized] || EXTRA_CATEGORY_PATTERNS[normalized];
  if (pattern) {
    return pattern.test(fullText);
  }

  return fullText.toLowerCase().includes(normalized);
}

export function matchesPopularChip(job: Job, chipId: string): boolean {
  if (!chipId) return true;
  const c = chipId.toLowerCase();
  const typeText = (job.type || '').toLowerCase();
  const locText = (job.location || '').toLowerCase();
  const countryText = (job.country || '').toLowerCase();

  if (c === 'remote') {
    return typeText.includes('remote') || locText.includes('remote');
  }
  if (c === 'contract') {
    return typeText.includes('contract');
  }
  if (c === 'permanent') {
    return typeText.includes('permanent') || typeText.includes('full');
  }
  if (['netherlands', 'india', 'poland', 'germany'].includes(c)) {
    return countryText.includes(c) || locText.includes(c);
  }
  if (c === 'it-software') {
    return (
      job.industry?.toLowerCase().includes('software') ||
      job.industry?.toLowerCase().includes('it') ||
      job.skills?.some((s) => /tech|soft|dev|code|cloud|data|agile|scrum/i.test(s)) ||
      false
    );
  }
  if (c === 'finance') {
    return (
      job.industry?.toLowerCase().includes('finance') ||
      job.industry?.toLowerCase().includes('banking') ||
      job.skills?.some((s) => /finance|risk|audit|bank/i.test(s)) ||
      false
    );
  }
  if (c === 'hr') {
    return (
      job.industry?.toLowerCase().includes('hr') ||
      job.industry?.toLowerCase().includes('recruitment') ||
      job.skills?.some((s) => /talent|hr|recruiting/i.test(s)) ||
      false
    );
  }
  if (c === 'marketing') {
    return (
      job.industry?.toLowerCase().includes('marketing') ||
      job.skills?.some((s) => /marketing|seo|growth|content/i.test(s)) ||
      false
    );
  }

  return true;
}
