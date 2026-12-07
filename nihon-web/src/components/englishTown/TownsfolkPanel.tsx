import { TalkPanel } from "../village/TalkPanel";
import { Portrait } from "../cast/GuideNote";
import { introduceTownsperson, TOWNSFOLK } from "../../lib/englishTown/townsfolk";
import type { TownsfolkId } from "../../lib/englishTown/townsfolk";
import type { TownNews } from "../../lib/englishTown/townNews";

type TownsfolkPanelProps = { townsperson: TownsfolkId; news: TownNews; onClose: () => void };

/** A townsperson's news for today, in English with its Vietnamese, with the way to their part of the site. */
export function TownsfolkPanel({ townsperson, news, onClose }: TownsfolkPanelProps) {
  const person = TOWNSFOLK[townsperson];
  return <TalkPanel name={person.name} introduction={introduceTownsperson(person)} portrait={<Portrait character={townsperson} mood={news.hasNews ? "happy" : "calm"} />}
    line={{ text: news.english, lang: "en-GB" }} translation={{ text: news.vietnamese, lang: "vi" }} links={news.links} onClose={onClose} />;
}
