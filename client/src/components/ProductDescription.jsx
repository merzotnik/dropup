import { useMemo } from 'react';
import { parseDescription } from '../data/description';
import '../styles/ProductDescription.scss';

function Block({ block }) {
  if (block.type === 'heading') return <h3 className="description__heading">{block.text}</h3>;
  if (block.type === 'list') {
    return (
      <ul className="description__list">
        {block.items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  }
  return <p className="description__text">{block.text}</p>;
}

export default function ProductDescription({ text }) {
  const { prose, specs } = useMemo(() => parseDescription(text), [text]);

  if (!prose.length && !specs.length) {
    return <p className="description__text">Опис цього товару буде додано найближчим часом.</p>;
  }

  const split = specs.length > 0 && prose.length > 0;
  const long = !specs.length && text.length > 600;

  return (
    <div className={`description ${split ? 'description--split' : ''} ${long ? 'description--long' : ''}`}>
      {prose.length > 0 && (
        <div className="description__prose">
          {prose.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </div>
      )}
      {specs.length > 0 && (
        <div className="description__specs">
          {specs.map((group, i) => (
            <section key={i} className="description__group">
              <h3 className="description__heading">{group.title}</h3>
              <dl className="description__table">
                {group.rows.map((row, j) => (
                  <div key={j}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
