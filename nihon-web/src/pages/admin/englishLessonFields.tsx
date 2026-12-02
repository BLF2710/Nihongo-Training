import { PARTS_OF_SPEECH, READING_KINDS } from '../../../../shared/course/english/schema.ts';
import type { Bilingual, DialogueLine, EnglishWord, Reading } from '../../../../shared/course/english/schema.ts';
import { plainReadingText, readingSegments } from '../../../../shared/course/english/readingText.ts';
import { input } from './adminData';
import { RowControls } from './lessonEditorFields';
import { replace, small } from './lessonEditorLists';

// Fields for the English course's lessons, where every word, example and line is written in English and Vietnamese.

const field = input + ' mt-0 min-w-[8rem] flex-1';
const BLANK_BILINGUAL: Bilingual = { english: '', vietnamese: '' };
const BLANK_WORD: EnglishWord = { word: '', ipa: '', partOfSpeech: PARTS_OF_SPEECH[0], vietnamese: '', definition: '', example: BLANK_BILINGUAL };
const isReadingKind = (value: string): value is Reading['kind'] => READING_KINDS.some(kind => kind === value);
const isPartOfSpeech = (value: string): value is EnglishWord['partOfSpeech'] => PARTS_OF_SPEECH.some(part => part === value);

type ListProps<T> = { label: string; items: readonly T[]; onChange: (items: T[]) => void };

/** One text box; `label` is read out and shown as its placeholder. */
function TextBox({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <input className={field} aria-label={label} placeholder={label.split(': ').at(-1)} value={value} onChange={event => onChange(event.target.value)} />;
}

/** The words of a lesson: the word, its IPA and part of speech, its Vietnamese meaning, a definition and an example. */
export function EnglishWordList({ label, items, onChange }: ListProps<EnglishWord>) {
  const update = (index: number, change: Partial<EnglishWord>) => onChange(replace(items, index, { ...items[index], ...change }));
  return <div className="grid gap-2">
    {items.map((word, index) => {
      const name = `${label} ${index + 1}`;
      return <div key={index} role="group" aria-label={name} className="grid gap-2 rounded-xl bg-gray-50 p-2">
        <div className="flex flex-wrap items-center gap-2">
          <TextBox label={`${name}: Word`} value={word.word} onChange={value => update(index, { word: value })} />
          <TextBox label={`${name}: IPA`} value={word.ipa} onChange={value => update(index, { ipa: value })} />
          <select className={field} aria-label={`${name}: Part of speech`} value={word.partOfSpeech} onChange={event => { if (isPartOfSpeech(event.target.value)) update(index, { partOfSpeech: event.target.value }); }}>
            {PARTS_OF_SPEECH.map(part => <option key={part} value={part}>{part}</option>)}
          </select>
          <TextBox label={`${name}: Vietnamese`} value={word.vietnamese} onChange={value => update(index, { vietnamese: value })} />
          <RowControls items={items} index={index} onChange={onChange} label={name} />
        </div>
        <TextBox label={`${name}: Definition`} value={word.definition} onChange={value => update(index, { definition: value })} />
        <div className="flex flex-wrap gap-2">
          <TextBox label={`${name}: Example in English`} value={word.example.english} onChange={value => update(index, { example: { ...word.example, english: value } })} />
          <TextBox label={`${name}: Example in Vietnamese`} value={word.example.vietnamese} onChange={value => update(index, { example: { ...word.example, vietnamese: value } })} />
        </div>
      </div>;
    })}
    <button type="button" className={small + ' justify-self-start'} onClick={() => onChange([...items, BLANK_WORD])}>+ Add {label.toLowerCase()}</button>
  </div>;
}

/** Sentences in English with their Vietnamese. */
export function BilingualList({ label, items, onChange }: ListProps<Bilingual>) {
  return <div className="grid gap-2">
    {items.map((item, index) => <div key={index} className="flex flex-wrap items-center gap-2 rounded-xl bg-gray-50 p-2">
      <TextBox label={`${label} ${index + 1}: English`} value={item.english} onChange={value => onChange(replace(items, index, { ...item, english: value }))} />
      <TextBox label={`${label} ${index + 1}: Vietnamese`} value={item.vietnamese} onChange={value => onChange(replace(items, index, { ...item, vietnamese: value }))} />
      <RowControls items={items} index={index} onChange={onChange} label={`${label} ${index + 1}`} />
    </div>)}
    <button type="button" className={small + ' justify-self-start'} onClick={() => onChange([...items, BLANK_BILINGUAL])}>+ Add {label.toLowerCase()}</button>
  </div>;
}

/** A conversation, one line at a time: who says it, in English and in Vietnamese. */
export function DialogueList({ label, items, onChange }: ListProps<DialogueLine>) {
  return <div className="grid gap-2">
    {items.map((line, index) => <div key={index} className="flex flex-wrap items-center gap-2 rounded-xl bg-gray-50 p-2">
      <TextBox label={`${label} ${index + 1}: Speaker`} value={line.speaker} onChange={value => onChange(replace(items, index, { ...line, speaker: value }))} />
      <TextBox label={`${label} ${index + 1}: English`} value={line.english} onChange={value => onChange(replace(items, index, { ...line, english: value }))} />
      <TextBox label={`${label} ${index + 1}: Vietnamese`} value={line.vietnamese} onChange={value => onChange(replace(items, index, { ...line, vietnamese: value }))} />
      <RowControls items={items} index={index} onChange={onChange} label={`${label} ${index + 1}`} />
    </div>)}
    <button type="button" className={small + ' justify-self-start'} onClick={() => onChange([...items, { speaker: '', ...BLANK_BILINGUAL }])}>+ Add {label.toLowerCase()}</button>
  </div>;
}

/** How long a reading is and how many of the lesson's words it marks, so the editor sees the importer's limits
 *  (220–520 words, at least five words marked) before saving. */
const readingTally = (paragraphs: readonly string[]) => ({
  words: paragraphs.map(plainReadingText).join(' ').split(/\s+/).filter(Boolean).length,
  marked: new Set(paragraphs.flatMap(paragraph => readingSegments(paragraph).flatMap(segment => segment.term ? [segment.term.toLowerCase()] : []))).size,
});

/** A track lesson's reading: its title and kind, its paragraphs with the lesson's words marked, and its Vietnamese
 *  summary. */
export function ReadingFields({ reading, onChange }: { reading: Reading; onChange: (reading: Reading) => void }) {
  const { paragraphs } = reading;
  const { words, marked } = readingTally(paragraphs);
  const changeParagraphs = (items: string[]) => onChange({ ...reading, paragraphs: items });
  return <div className="grid gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <TextBox label="Reading: Title" value={reading.title} onChange={value => onChange({ ...reading, title: value })} />
      <select className={field} aria-label="Reading: Kind" value={reading.kind} onChange={event => { if (isReadingKind(event.target.value)) onChange({ ...reading, kind: event.target.value }); }}>
        {READING_KINDS.map(kind => <option key={kind} value={kind}>{kind}</option>)}
      </select>
    </div>
    <p className="text-sm text-gray-600">Mark a word of the lesson as <code>[[word]]</code>, or <code>[[words|word]]</code> when the sentence changes its form. {words} words · {marked} of the lesson's words marked.</p>
    {paragraphs.map((paragraph, index) => <div key={index} className="flex items-start gap-2">
      <textarea className={input + ' mt-0'} rows={4} aria-label={`Reading: Paragraph ${index + 1}`} value={paragraph} onChange={event => changeParagraphs(replace(paragraphs, index, event.target.value))} />
      <RowControls items={paragraphs} index={index} onChange={changeParagraphs} label={`Paragraph ${index + 1}`} />
    </div>)}
    <button type="button" className={small + ' justify-self-start'} onClick={() => changeParagraphs([...paragraphs, ''])}>+ Add paragraph</button>
    <label className="text-sm font-semibold">Vietnamese summary<textarea className={input + ' font-normal'} rows={3} lang="vi" value={reading.summaryVi} onChange={event => onChange({ ...reading, summaryVi: event.target.value })} /></label>
  </div>;
}
