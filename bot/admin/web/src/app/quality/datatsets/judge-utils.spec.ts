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

import { DatasetRunJudgementState, DatasetRunJudgementStats, JudgeVerdict } from './models';
import { isJudgementActive, judgeFlagCount, judgeNotJudgedCount, judgeProcessedCount, judgeVerdictSegments } from './judge-utils';

describe('judge utils', () => {
  const stats = {
    totalQuestions: 10,
    judgedQuestions: 8,
    pendingQuestions: 0,
    skippedQuestions: 1,
    failedQuestions: 1,
    verdictCounts: {
      [JudgeVerdict.FAITHFUL]: 4,
      [JudgeVerdict.PARTIALLY_FAITHFUL]: 2,
      [JudgeVerdict.NOT_FAITHFUL]: 2,
      [JudgeVerdict.NOT_EVALUABLE]: 0
    },
    groundTruthReviewNeeded: 1,
    unsupportedExtraFacts: 2,
    statusInconsistent: 1
  } as DatasetRunJudgementStats;

  it('builds the verdict bar from the judged questions, without empty segments', () => {
    const segments = judgeVerdictSegments(stats);
    expect(segments.map((s) => s.verdict)).toEqual([JudgeVerdict.FAITHFUL, JudgeVerdict.PARTIALLY_FAITHFUL, JudgeVerdict.NOT_FAITHFUL]);
    expect(segments.map((s) => s.percent)).toEqual([50, 25, 25]);
    expect(judgeVerdictSegments({ ...stats, judgedQuestions: 0 })).toEqual([]);
  });

  it('counts the points to check and the questions not judged', () => {
    expect(judgeFlagCount(stats)).toBe(4);
    expect(judgeNotJudgedCount(stats)).toBe(2);
    expect(judgeProcessedCount({ ...stats, pendingQuestions: 3 })).toBe(7);
  });

  it('tells whether an evaluation is still running', () => {
    expect(isJudgementActive({ state: DatasetRunJudgementState.QUEUED } as any)).toBeTrue();
    expect(isJudgementActive({ state: DatasetRunJudgementState.RUNNING } as any)).toBeTrue();
    expect(isJudgementActive({ state: DatasetRunJudgementState.COMPLETED } as any)).toBeFalse();
    expect(isJudgementActive(null)).toBeFalse();
  });
});
