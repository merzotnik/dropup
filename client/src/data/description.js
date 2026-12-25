// Turns the plain text of a product description into blocks that can be styled.
// The words stay as they are; only their structure is recognised.
const ENTITIES = {
  bull: '•', nbsp: ' ', amp: '&', quot: '"', lt: '<', gt: '>', deg: '°',
  times: '×', ndash: '–', mdash: '—', laquo: '«', raquo: '»',
};
const BULLET = /^(•|[-–—*](?=\s))\s*/;
const PAIR = /^([^:.!?]{2,45}?)\s*:\s*(\S.*)$/;
const SHORT = 45;

const decode = (text) => text.replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name] ?? match);

function classify(line) {
  const bulleted = BULLET.test(line);
  const text = line.replace(BULLET, '');
  if (text.endsWith(':') && text.length < 80) return { type: 'heading', text: text.slice(0, -1).trim() };

  const [, label, value] = text.match(PAIR) ?? [];
  // Without a bullet only short pairs count, otherwise it is an ordinary sentence
  if (label && (bulleted || (label.length <= 35 && value.length <= 60))) {
    return { type: 'specs', row: { label, value } };
  }
  if (bulleted || (text.length < SHORT && !/[.!?]$/.test(text))) return { type: 'list', item: text };
  return { type: 'text', text };
}

export function parseDescription(description) {
  const prose = [];
  const specs = [];
  let last = null;

  decode(description ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map(classify)
    .forEach((line) => {
      if (line.type === 'specs') {
        if (last?.type !== 'specs') {
          // The heading just above belongs to the table
          const title = prose.at(-1)?.type === 'heading' ? prose.pop().text : 'Характеристики';
          specs.push({ title, rows: [] });
        }
        specs.at(-1).rows.push(line.row);
      } else if (line.type === 'list') {
        if (last?.type !== 'list') prose.push({ type: 'list', items: [] });
        prose.at(-1).items.push(line.item);
      } else {
        prose.push(line);
      }
      last = line;
    });

  return { prose, specs };
}
