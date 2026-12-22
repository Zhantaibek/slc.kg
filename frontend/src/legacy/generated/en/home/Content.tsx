// AUTO-GENERATED from /en/home-english/ by scripts/legacy/import-page.mjs. Do not edit by hand:
// re-run the importer, or move the markup into a hand-written component in src/components.
// @ts-nocheck
import Section01 from './sections/Section01';
import Section02 from './sections/Section02';
import Section03 from './sections/Section03';
import Section04 from './sections/Section04';
import Section05 from './sections/Section05';
import Section06 from './sections/Section06';
import Section07 from './sections/Section07';
import Section08 from './sections/Section08';
import Section09 from './sections/Section09';
import Section10 from './sections/Section10';

export default function Content({ replace = {} }) {
  return (
    <div className={"btContentWrap btClear"}>
      {"\n\t\t\t\t"}
      <div className={"btContentHolder"}>
        {"\n\t\t\t\n\t\t\t"}
        <div className={"btContent"}>
          {"\n\t\t\t"}
          <div className={"bt_bb_wrapper"} data-templates-time={""}>
            {replace.Section01 ?? <Section01 />}
            {replace.Section02 ?? <Section02 />}
            {replace.Section03 ?? <Section03 />}
            {replace.Section04 ?? <Section04 />}
            {replace.Section05 ?? <Section05 />}
            {replace.Section06 ?? <Section06 />}
            {replace.Section07 ?? <Section07 />}
            {replace.Section08 ?? <Section08 />}
            {replace.Section09 ?? <Section09 />}
            {replace.Section10 ?? <Section10 />}
          </div>
          <span id={"bt_bb_fe_preview_toggler"} className={"bt_bb_fe_preview_toggler"} title={"Edit/Preview"}></span>
          {"\t\t"}
        </div>
        {"\n \n\t"}
      </div>
      {"\n"}
    </div>
  );
}
