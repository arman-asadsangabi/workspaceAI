import { z } from "zod";

// Zod schemas for the JSON contracts stored in StudyArtifact.content.
// Plan §5. Validate before persisting; never trust raw model output.

export const TopicSplitSchema = z.object({
  topics: z
    .array(
      z.object({
        name: z.string().min(1).max(120),
        sourceText: z.string().min(1),
      }),
    )
    .min(1)
    .max(12),
});

export const FlashcardsSchema = z.object({
  cards: z
    .array(
      z.object({
        id: z.string().min(1),
        front: z.string().min(1),
        back: z.string().min(1),
      }),
    )
    .min(1)
    .max(40),
});

export const QuizSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string().min(1),
        prompt: z.string().min(1),
        choices: z.array(z.string().min(1)).length(4),
        correctIndex: z.number().int().min(0).max(3),
        explanation: z.string().min(1),
      }),
    )
    .min(1)
    .max(20),
});

export const StudyGuideSchema = z.object({
  sections: z
    .array(
      z.object({
        heading: z.string().min(1),
        body: z.string().min(1),
      }),
    )
    .min(1)
    .max(20),
});

export const SummarySchema = z.object({
  tldr: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).min(2).max(12),
});

export type Flashcards = z.infer<typeof FlashcardsSchema>;
export type Quiz = z.infer<typeof QuizSchema>;
export type StudyGuide = z.infer<typeof StudyGuideSchema>;
export type Summary = z.infer<typeof SummarySchema>;
export type TopicSplit = z.infer<typeof TopicSplitSchema>;

// LearningEvent payload shapes
export const FlashcardFlippedPayload = z.object({
  cardId: z.string(),
});
export const FlashcardRatedPayload = z.object({
  cardId: z.string(),
  knew: z.boolean(),
});
export const QuizAnsweredPayload = z.object({
  questionId: z.string(),
  chosenIndex: z.number().int(),
  correct: z.boolean(),
  msSpent: z.number().int().nonnegative(),
});
export const QuizCompletedPayload = z.object({
  correctCount: z.number().int().nonnegative(),
  totalCount: z.number().int().positive(),
  msSpent: z.number().int().nonnegative(),
});
export const ViewedPayload = z.object({
  msSpent: z.number().int().nonnegative().optional(),
});
export const SessionTimePayload = z.object({
  msSpent: z.number().int().nonnegative(),
});
