// Read the JSON object assigned by a resort's script without executing the script.
export default function readAssignment(script, assignment) {
  const match = assignment.exec(script ?? '');
  if (!match) return null;

  const start = match.index + match[0].length;
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let index = start; index < script.length; index += 1) {
    const character = script[index];
    if (quoted) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === '"') quoted = false;
    } else if (character === '"') quoted = true;
    else if (character === '{') depth += 1;
    else if (character === '}') {
      depth -= 1;
      if (depth === 0) return JSON.parse(script.slice(start, index + 1));
    }
  }
  return null;
}
