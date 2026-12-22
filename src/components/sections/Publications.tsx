import { publications } from "@/data/publications";

// External, already-published student content. Keep it separate from the
// three flagship case studies and link to the original university site.
export function Publications() {
  return (
    <section id="publications" aria-labelledby="publications-title" className="flat-spacing" style={{ paddingTop: 0 }}>
      <div className="sect-tag text-caption fw-medium no-div">
        <i className="icon icon-edu" aria-hidden="true" />
        Published Writing
      </div>
      <h2 id="publications-title" className="s-title letter-space--2 text-black-72">
        Student Voices at York
      </h2>
      <p className="s-desc text-black-56 vg-pub-intro">
        Three articles for the University of York&apos;s blog, written for new and prospective students.
      </p>

      <ul className="vg-pub-grid">
        {publications.map((article) => (
          <li key={article.url}>
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="vg-pub-card">
              <time dateTime={article.date} className="vg-pub-date">{article.dateLabel}</time>
              <h3 className="vg-pub-title letter-space--2">{article.title}</h3>
              <p className="vg-pub-summary">{article.description}</p>
              <span className="vg-pub-more">
                Read article
                <i className="icon icon-arrow-right-top" aria-hidden="true" />
                <span className="visually-hidden">(opens in a new tab)</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
