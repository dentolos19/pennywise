import { describe, expect, test } from "bun:test";

import lessons from "#/lib/data/lessons.json";
import { nextLesson } from "#/lib/lessons";
import { shuffle } from "#/lib/utils";

describe("lessons", () => {
  test("every question has a valid answer and an explanation", () => {
    for (const question of lessons.flatMap((lesson) => lesson.questions)) {
      expect(question.choices[question.answerIndex]).toBeString();
      expect(new Set(question.choices).size).toBe(question.choices.length);
      expect(question.explanation.length).toBeGreaterThan(0);
    }
  });

  test("the next lesson is one not passed, then one not earned today", () => {
    const list = [{ id: "a" }, { id: "b" }];
    expect(nextLesson(list, [])?.id).toBe("a");
    expect(nextLesson(list, [{ id: "a", earnedToday: false }])?.id).toBe("b");
    const passed = [
      { id: "a", earnedToday: true },
      { id: "b", earnedToday: false },
    ];
    expect(nextLesson(list, passed)?.id).toBe("b");
    expect(nextLesson(list, [passed[0], { id: "b", earnedToday: true }])).toBeUndefined();
  });

  test("shuffling keeps every item, changes the order, and leaves the original", () => {
    const items = [0, 1, 2, 3];
    expect(shuffle(items, () => 0)).toEqual([1, 2, 3, 0]);
    expect(shuffle(items, () => 0.999)).toEqual(items);
    expect(shuffle(items).sort()).toEqual(items);
    expect(items).toEqual([0, 1, 2, 3]);
  });
});
