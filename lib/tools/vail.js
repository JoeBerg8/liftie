import Debug from 'debug';
import select from '../select.js';
import { allText } from './domutil.js';
import readAssignment from './json-assignment.js';

const debug = Debug('liftie:resort:vail');

const statuses = ['closed', 'open', 'hold', 'scheduled'];
const assignment = /\bFR\.TerrainStatusFeed\s*=\s*(?=\{)/;

// Read lift states from the JSON on Vail Resorts' public lift boards.
export default function parse(dom) {
  for (const script of select(dom, 'script')) {
    const feed = readAssignment(allText(script), assignment);
    if (!Array.isArray(feed?.Lifts)) continue;
    const liftStatus = Object.fromEntries(
      feed.Lifts.map(({ Name, Status }) => {
        // Keep the name and Liftie state expected by the lift status API.
        return [Name.trim(), statuses[Status]];
      })
    );
    debug('vail Lift Status:', liftStatus);
    return liftStatus;
  }
  return {};
}
