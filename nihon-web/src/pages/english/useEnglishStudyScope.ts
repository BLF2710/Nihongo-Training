import { use, useDeferredValue, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ALL_UNITS } from "../../components/englishStudy/EnglishStudyFrame";
import { ENGLISH_UNITS, loadEnglishLessons } from "../../data/englishCourse";
import { useEnglishCourseLevel } from "../../lib/courseLevel";
import { unitsOfLevel } from "../../lib/englishStudy";

/**
 * The level the learner chose, its units, and the unit picked in the address (`?unit=`), or all of them.
 * Suspends while the level's lessons load (the page's loading screen shows); after a change of level the page keeps
 * showing the previous level until the new one has loaded.
 */
export function useEnglishStudyScope() {
  const level = useDeferredValue(useEnglishCourseLevel());
  const levelLessons = use(loadEnglishLessons(level));
  const [params, setParams] = useSearchParams();
  const units = useMemo(() => unitsOfLevel(ENGLISH_UNITS, level), [level]);
  const requested = params.get("unit");
  const unitId = units.some(unit => unit.id === requested) ? requested ?? ALL_UNITS : ALL_UNITS;
  // Kept between renders, so pages can build on the list (and draw random questions from it) only when it changes.
  const lessons = useMemo(() => {
    const isInScope = (lessonUnitId: string) => unitId === ALL_UNITS ? units.some(unit => unit.id === lessonUnitId) : lessonUnitId === unitId;
    return levelLessons.filter(lesson => isInScope(lesson.unitId));
  }, [levelLessons, unitId, units]);
  const chooseUnit = (id: string) => setParams(id === ALL_UNITS ? {} : { unit: id });
  return { level, units, unitId, lessons, chooseUnit };
}
