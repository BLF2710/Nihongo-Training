import { useCallback, useEffect, useRef, useState } from "react";
import type { ListeningLine } from "../../../../shared/course/english/schema.ts";
import { plainReadingText } from "../../../../shared/course/english/readingText.ts";
import type { SpeakerCasting } from "../../lib/englishVoices";
import { speakEnglishAs, stopEnglishSpeech } from "../../services/englishSpeech";

type PlayerInput = { lines: readonly ListeningLine[]; casting: Readonly<Record<string, SpeakerCasting>>; rate: number };

/** Reads a script aloud line by line, each in its speaker's voice. `lineIndex` is the line being read (or where a
 *  stopped script resumes); `hasHeardAll` turns true once every line has been read through. */
export function useScriptPlayer({ lines, casting, rate }: PlayerInput) {
  const [lineIndex, setLineIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasHeardAll, setHasHeardAll] = useState(false);
  // Each play gets a number; a line that ends after a stop or a newer play belongs to an old one and is ignored.
  const playId = useRef(0);

  const playFrom = useCallback((start: number) => {
    const id = ++playId.current;
    const speakLine = (index: number) => {
      const line = lines[index];
      if (playId.current !== id) return;
      if (!line) { setIsPlaying(false); setLineIndex(0); setHasHeardAll(true); return; }
      setLineIndex(index);
      const voice = casting[line.speaker] ?? { voiceName: null, pitch: 1 };
      const stop = () => { if (playId.current === id) setIsPlaying(false); };
      if (!speakEnglishAs(plainReadingText(line.text), { ...voice, rate }, () => speakLine(index + 1), stop)) stop();
    };
    setIsPlaying(true);
    speakLine(start);
  }, [lines, casting, rate]);

  const stop = useCallback(() => { playId.current += 1; stopEnglishSpeech(); setIsPlaying(false); }, []);
  useEffect(() => () => { playId.current += 1; stopEnglishSpeech(); }, []);

  return { lineIndex, isPlaying, hasHeardAll, play: () => playFrom(lineIndex), restart: () => playFrom(0), stop };
}
