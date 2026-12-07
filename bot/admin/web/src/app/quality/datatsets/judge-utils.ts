/*
 * Copyright (C) 2017/2026 SNCF Connect & Tech
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { DatasetQuestionJudgement, DatasetRunJudgementState, DatasetRunJudgementStats, DatasetRunJudgementSummary, JudgeVerdict } from './models';

/** Display order of the verdicts in the stacked bars. */
export const JUDGE_VERDICT_ORDER: JudgeVerdict[] = [
  JudgeVerdict.FAITHFUL,
  JudgeVerdict.PARTIALLY_FAITHFUL,
  JudgeVerdict.NOT_FAITHFUL,
  JudgeVerdict.NOT_EVALUABLE
];

/** Nebular status of each verdict. */
export const JUDGE_VERDICT_STATUS: Record<JudgeVerdict, string> = {
  [JudgeVerdict.FAITHFUL]: 'success',
  [JudgeVerdict.PARTIALLY_FAITHFUL]: 'warning',
  [JudgeVerdict.NOT_FAITHFUL]: 'danger',
  [JudgeVerdict.NOT_EVALUABLE]: 'basic'
};

export interface JudgeVerdictSegment {
  verdict: JudgeVerdict;
  count: number;
  percent: number;
}

export function isJudgementActive(judgement: DatasetRunJudgementSummary | null | undefined): boolean {
  return judgement?.state === DatasetRunJudgementState.QUEUED || judgement?.state === DatasetRunJudgementState.RUNNING;
}

/** Non-empty segments of the verdict bar, as a share of the judged questions. */
export function judgeVerdictSegments(stats: DatasetRunJudgementStats): JudgeVerdictSegment[] {
  const total = stats.judgedQuestions;
  if (!total) return [];
  return JUDGE_VERDICT_ORDER.map((verdict) => ({ verdict, count: stats.verdictCounts?.[verdict] ?? 0, percent: 0 }))
    .filter((segment) => segment.count > 0)
    .map((segment) => ({ ...segment, percent: (100 * segment.count) / total }));
}

/** Points to check: ground truths to review, unsupported facts and inconsistent statuses. */
export function judgeFlagCount(stats: DatasetRunJudgementStats): number {
  return (stats.groundTruthReviewNeeded ?? 0) + (stats.unsupportedExtraFacts ?? 0) + (stats.statusInconsistent ?? 0);
}

/** Questions of the evaluation that were not judged (skipped or failed). */
export function judgeNotJudgedCount(stats: DatasetRunJudgementStats): number {
  return (stats.skippedQuestions ?? 0) + (stats.failedQuestions ?? 0);
}

/** Questions already processed by a running evaluation. */
export function judgeProcessedCount(stats: DatasetRunJudgementStats): number {
  return stats.totalQuestions - (stats.pendingQuestions ?? 0);
}

/** Translation key of the verdict: a question judged without ground truth reads "no reference", not "not evaluable". */
export function judgeVerdictLabelKey(judgement: DatasetQuestionJudgement): string {
  const key = judgement.groundTruthMissing && judgement.verdict === JudgeVerdict.NOT_EVALUABLE ? 'NO_GROUND_TRUTH' : judgement.verdict;
  return 'quality.dataset-judge.verdicts.' + key;
}

/** True when the judge found facts of the answer that the retrieved documents do not support. */
export function isAnswerUngrounded(judgement: DatasetQuestionJudgement | null | undefined): boolean {
  return judgement?.answerFacts != null && judgement.groundedFacts != null && judgement.groundedFacts < judgement.answerFacts;
}

/** Nebular status of the answer grounding: every fact supported, most of them, or less than half. Null without facts. */
export function answerGroundingStatus(judgement: DatasetQuestionJudgement | null | undefined): string | null {
  if (!judgement?.answerFacts || judgement.groundedFacts == null) return null;
  if (judgement.groundedFacts === judgement.answerFacts) return 'success';
  return judgement.groundedFacts * 2 >= judgement.answerFacts ? 'warning' : 'danger';
}

/** Nebular status of a RAG answer status. */
export function ragAnswerStatusLevel(status: string | null | undefined): string {
  switch (status) {
    case 'found_in_context':
      return 'success';
    case 'not_found_in_context':
      return 'warning';
    case 'technical_error':
    case 'injection_attempt':
      return 'danger';
    default:
      return 'basic';
  }
}

/** True when a question judgement needs a second look. */
export function questionNeedsReview(judgement: DatasetQuestionJudgement | null | undefined): boolean {
  return !!judgement && (judgement.groundTruthReviewNeeded || judgement.unsupportedExtraFacts || judgement.statusInconsistent);
}
