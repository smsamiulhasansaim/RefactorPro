
export enum IssueSeverity {
  CRITICAL = 'CRITICAL',
  WARNING = 'WARNING',
  NOTICE = 'NOTICE',
  OPTIMIZATION = 'OPTIMIZATION'
}

export type DeveloperMood = 'Flow' | 'Chaos' | 'Zen' | 'Grind' | 'Init';

export interface RefactorIssue {
  id: string;
  type: string;
  severity: IssueSeverity;
  line: number;
  description: string;
  suggestion: string;
  snippet?: string;
}

export interface AuditResult {
  fileName: string;
  language: 'php' | 'javascript';
  issues: RefactorIssue[];
  techDebtScore: number; // 0-100, where 100 is "abandon hope"
  refactoredCode: string;
}

export interface FileData {
  name: string;
  content: string;
  language: 'php' | 'javascript';
}

export type ViewState = 'dashboard' | 'audit' | 'diff' | 'history';
