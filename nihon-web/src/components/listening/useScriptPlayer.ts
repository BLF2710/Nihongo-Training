import { useCallback, useEffect, useRef, useState } from "react";
import type { ListeningLine } from "../../../../shared/course/listening.ts";
import type { SpeakerCasting } from "../../lib/speakerCasting";
import type { SpeechVoiceOptions } from "../../services/browserSpeech";

/** How a page's language reads a line aloud (false when it can't) and stops reading. */
export type ScriptSpeech = {
  speakLine: (text: string, voice: SpeechVoiceOptions, onEnd: () => void, onError: () => void) => boolean;
  stop: () => void;
};
type PlayerInput = { lines: readonly ListeningLine[]; casting: Readonly<Record<string, SpeakerCasting>>; rate: number; speech: ScriptSpeech };

/** Reads a script aloud line by line, each in its speaker's voice. `lineIndex` is the line being read, or where a
 *  paused script resumes; it equals the number of lines once the script has been read to the end. `seek` moves to a
 *  line (and keeps playing if it was), `skip` moves by a number of lines. */
export function useScriptPlayer({ lines, casting, rate, speech }: PlayerInput) {
  const [lineIndex, setLineIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  // Each play gets a number; a line that ends after a pause, a seek or a newer play belongs to an old one and is ignored.
  const playId = useRef(0);
  const isAtEnd = lineIndex >= lines.length;

  const playFrom = useCallback((start: number) => {
    const id = ++playId.current;
    const speakLine = (index: number) => {
      if (playId.current !== id) return;
      setLineIndex(index);
      const line = lines[index];
      if (!line) { setIsPlaying(false); return; }
      const voice = casting[line.speaker] ?? { voiceName: null, pitch: 1 };
      const stop = () => { if (playId.current === id) setIsPlaying(false); };
      if (!speech.speakLine(line.text, { ...voice, rate }, () => speakLine(index + 1), stop)) stop();
    };
    setIsPlaying(true);
    speakLine(start);
  }, [lines, casting, rate, speech]);

  const pause = useCallback(() => { playId.current += 1; speech.stop(); setIsPlaying(false); }, [speech]);
  const seek = (index: number) => {
    const line = Math.min(Math.max(0, index), lines.length);
    if (isPlaying && line < lines.length) { playFrom(line); return; }
    if (isPlaying) pause();
    setLineIndex(line);
  };
  useEffect(() => () => { playId.current += 1; speech.stop(); }, [speech]);

  return {
    lineIndex, isPlaying, isAtEnd, pause, seek,
    play: () => playFrom(isAtEnd ? 0 : lineIndex),
    skip: (lineCount: number) => seek(lineIndex + lineCount),
  };
}
