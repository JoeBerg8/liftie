import Debug from 'debug';
import select from '../../select.js';
import { allText } from '../../tools/domutil.js';
import readAssignment from '../../tools/json-assignment.js';

const debug = Debug('liftie:resort:alta');
const assignment = /\bwindow\.Alta\s*=\s*(?=\{)/;

// Read Alta's lift states from its published JSON object.
export default function parse(dom) {
  const dataScript = select(dom, 'script')
    .map(script => allText(script).trim())
    .find(script => script.includes('window.Alta = '));

  const lifts = readAssignment(dataScript, assignment)?.liftStatus?.lifts ?? [];
  const liftStatus = Object.fromEntries(
    lifts.map(({ name, open }) => {
      // Translate Alta's reported boolean into Liftie's vocabulary.
      return [name, open ? 'open' : 'closed'];
    })
  );

  debug('Alta Lift Status:', liftStatus);
  return liftStatus;
}
