import { booklet } from "@/lib/site-content";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** Le Couloir Vert : territoire, patrimoine écologique, trois réponses (booklet p. 4 à 8). */
export function BookletTerritory() {
  const { map, territory, heritage, answers } = booklet;
  return (
    <section className="section wrap booklet">
      <span className="eyebrow">Le Couloir Vert en un coup d’œil</span>
      <figure className="booklet-figure">
        <img
          src={`${base}${map.src}`}
          alt={map.alt}
          width={819}
          height={584}
          loading="lazy"
          decoding="async"
        />
        <figcaption>
          {map.credit} · Source : {map.source}
        </figcaption>
      </figure>

      <div className="booklet-columns">
        <article>
          <h2>{territory.title}</h2>
          <p>{territory.text}</p>
          <p>{territory.population}</p>
          <ul className="booklet-tags" aria-label="Provinces concernées">
            {territory.provinces.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="source-note">Source : {territory.source}.</p>
        </article>
        <article>
          <h2>{heritage.title}</h2>
          <p>{heritage.intro}</p>
          <ul className="booklet-list">
            {heritage.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
          <p>{heritage.text}</p>
          <p className="source-note">Source : {heritage.source}.</p>
        </article>
      </div>

      <h2 className="mt-14">{answers.title}</h2>
      <div className="booklet-cards">
        {answers.items.map((a) => (
          <article className="governance-item" key={a.title}>
            <span>Objectif</span>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </article>
        ))}
      </div>
      <p className="booklet-quote">{answers.pillars}</p>
      <p className="source-note">
        {answers.note} Source : {answers.source}.
      </p>
    </section>
  );
}

/** Gouvernance : missions du Conseiller spécial, administration, acteurs (booklet p. 12 à 16). */
export function BookletGovernance() {
  const { presidential, administration, actors, implementers } = booklet;
  return (
    <section className="section wrap booklet">
      <span className="eyebrow">Une impulsion présidentielle, une mobilisation de l’État</span>
      <p className="booklet-quote">{presidential.intro}</p>

      <div className="booklet-columns">
        <article>
          <h2>Missions du Conseiller spécial</h2>
          <ul className="booklet-list">
            {presidential.advisorMissions.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <p className="source-note">Source : {presidential.source}.</p>
        </article>
        <article>
          <h2>{implementers.title}</h2>
          {implementers.items.map((i) => (
            <div className="booklet-actor" key={i.title}>
              <h3>{i.title}</h3>
              <p>{i.text}</p>
            </div>
          ))}
          <p className="source-note">Source : {implementers.source}.</p>
        </article>
      </div>

      <h2 className="mt-14">{administration.title}</h2>
      <p className="section-intro">{administration.intro}</p>
      <div className="booklet-cards booklet-cards-4">
        {administration.items.map((a) => (
          <article className="governance-item" key={a.title}>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </article>
        ))}
      </div>
      <p className="source-note">Source : {administration.source}.</p>

      <h2 className="mt-14">{actors.title}</h2>
      <div className="booklet-cards">
        {actors.columns.map((c) => (
          <article className="partner" key={c.title}>
            <h3>{c.title}</h3>
            <ul className="booklet-list">
              {c.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p className="source-note">Source : {actors.source}.</p>
    </section>
  );
}
