import { Panel, Chip, sectionTitle, displayFont } from "@/components/ui";

export const metadata = {
  title: "Tietosuoja — BoksiLoki",
};

const sections = [
  {
    title: "1. Rekisterinpitäjä",
    paragraphs: [
      { todo: true, text: "Toiminimi Janne Piiroinen" },
      { todo: true, text: "Y-tunnus: 3649483-1" },
      { todo: true, text: "Yhteystiedot: janne.piiroinen1989@gmail.com" },
    ],
  },
  {
    title: "2. Mitä tietoja keräämme",
    blocks: [
      {
        heading: "Tilin tiedot",
        bullets: [
          "Nimi ja sähköpostiosoite, jotka saamme Googlelta kun kirjaudut (emme saa salasanaasi)",
          "Tilin luontiaika ja tieto tekoälytoimintojen käyttökerroista käyttörajojen seurantaa varten",
          "Kirjautumisen ylläpitoon tarvittava välttämätön eväste, joka sisältää vain käyttäjätunnisteen",
        ],
      },
      {
        heading: "Palaute",
        bullets: ["Lähettämäsi palautteen teksti, lähetysaika ja näkymä, josta lähetit sen"],
      },
      {
        heading: "Treenidata jonka syötät itse",
        bullets: ["Treenien kuvaukset, tulokset, päivämäärät", "Henkilökohtaiset ennätykset (liikkeen nimi, päivämäärä, kilomäärä)"],
      },
      {
        heading: "Valinnaiset terveyteen liittyvät mittarit (syötät nämä itse, eivät ole pakollisia)",
        bullets: ["Aamusyke, treenin aikainen keskisyke", "Sykevälivaihtelu (HRV)", "Unen kesto", "Koettu rasitustuntemus (RPE)"],
      },
    ],
    paragraphs: [
      {
        text:
          "Näitä mittareita käsitellään GDPR:n tarkoittamana erityisenä henkilötietoryhmänä (terveystieto). Käsittelemme niitä vain, jos syötät ne itse vapaaehtoisesti — käsittelyn peruste on tällöin nimenomainen suostumuksesi.",
      },
      {
        text:
          "Suostumus kysytään erillisellä valintaruudulla, eikä terveysmittareita voi syöttää tai tallentaa ilman sitä. Suostumus ja sen antoaika tallennetaan tilillesi. Voit peruuttaa suostumuksen milloin tahansa sovelluksen asetuksissa: tällöin kentät piilotetaan, eikä aiemmin tallennettuja mittareita enää lähetetä tekoälyn käsiteltäväksi. Aiemmin tallennetut mittarit säilyvät, kunnes poistat merkinnät tai tilisi.",
      },
    ],
  },
  {
    title: "3. Mihin tietoja käytetään",
    bullets: [
      "Treenien ja kehityksen seurantaan omassa käytössäsi",
      "Tekoälypohjaisten treeniehdotusten ja kehitysraporttien tuottamiseen syöttämäsi datan pohjalta",
      "Emme käytä tietojasi mainontaan emmekä myy niitä kolmansille osapuolille",
    ],
  },
  {
    title: "4. Kenelle tietoja luovutetaan (alihankkijat)",
    paragraphs: [
      {
        text:
          "Käytämme seuraavia palveluntarjoajia tietojen käsittelyssä. Kaikilla on oma tietosuojakäytäntönsä, ja niiden kanssa on sovittu tietojenkäsittelystä (DPA):",
      },
    ],
    bullets: [
      "Neon (EU, Frankfurt) — tietokannan hosting, jossa treeni- ja käyttäjädata säilytetään salattuna. Myös sovelluksen palvelinfunktiot (Vercel) ajetaan Frankfurtissa.",
      "Google (kirjautuminen) — vahvistaa henkilöllisyytesi ja välittää meille nimesi ja sähköpostiosoitteesi. Treenidataa ei lähetetä Googlelle.",
      "Anthropic (Yhdysvallat) — käsittelee syöttämääsi treenidataa tuottaakseen tekoälypohjaisia treeniehdotuksia ja raportteja. Dataa ei käytetä Anthropicin mallien kouluttamiseen.",
    ],
    paragraphsAfter: [
      {
        text:
          "Tietokanta ja sen sisältämä data pysyvät EU/ETA-alueella (Neon, Frankfurt). Ainoa EU:n ulkopuolelle siirtyvä tietosisältö on syöttämäsi treenidata, joka lähetetään Anthropicille (Yhdysvallat) tekoälypohjaisten treeniehdotusten ja raporttien tuottamista varten — tämä tiedonsiirto perustuu EU:n vakiosopimuslausekkeisiin (Standard Contractual Clauses, 2021).",
      },
      {
        todo: true,
        text:
          "Tarkista oman tilisi/sopimustasosi kohdalta suoraan Anthropicin ajantasainen DPA-dokumentti ennen julkaisua tuotantokäyttöön, erityisesti jos käyttäjämäärä kasvaa tai käsittelet maksavia asiakkaita.",
      },
    ],
  },
  {
    title: "5. Säilytysaika",
    paragraphs: [
      { text: "Tietoja säilytetään niin kauan kuin tilisi on aktiivinen. Voit poistaa tilisi ja kaikki tietosi milloin tahansa sovelluksen asetuksista (katso kohta 7)." },
    ],
  },
  {
    title: "6. Tietoturva",
    bullets: ["Kaikki tiedonsiirto on salattu (HTTPS/TLS)", "Tietokanta on salattu levossa", "Pääsy tuotantojärjestelmään on rajattu"],
  },
  {
    title: "7. Oikeutesi",
    paragraphs: [{ text: "Sinulla on oikeus:" }],
    bullets: [
      "Tarkastaa mitä tietoja sinusta on tallennettu",
      "Pyytää tietojen korjaamista",
      "Poistaa tilisi ja kaikki tietosi kokonaan (Asetukset → Poista tilini ja tietoni)",
      "Ladata tietosi koneluettavassa muodossa ja siirtää ne toiseen palveluun (Asetukset → Lataa tietoni)",
      "Peruuttaa antamasi suostumus terveysmittareiden käsittelyyn milloin tahansa — tämä ei vaikuta muun datasi käsittelyyn",
      "Tehdä valitus tietosuojavaltuutetun toimistolle (tietosuoja.fi), jos koet että tietojasi on käsitelty virheellisesti",
    ],
    paragraphsAfter: [{ todo: true, text: "Näiden oikeuksien käyttämiseksi, ota yhteyttä: janne.piiroinen1989@gmail.com" }],
  },
  {
    title: "8. Muutokset tähän selosteeseen",
    paragraphs: [{ text: "Jos päivitämme tätä selostetta merkittävästi, ilmoitamme siitä sovelluksen kautta." }],
  },
];

function Bullets({ items }) {
  return (
    <div style={{ marginTop: 8, fontSize: 15, lineHeight: 1.55 }}>
      {items.map((b, i) => (
        <div key={i} style={{ display: "flex", gap: 10, marginBottom: 4, paddingLeft: 2 }}>
          <span aria-hidden="true" style={{ fontWeight: 600 }}>•</span>
          <span>{b}</span>
        </div>
      ))}
    </div>
  );
}

function Paragraphs({ items }) {
  return (
    <>
      {items.map((p, i) => (
        <div
          key={i}
          style={{
            marginTop: 8,
            fontSize: 15,
            lineHeight: 1.6,
            ...(p.todo ? { borderLeft: "6px solid var(--accent)", paddingLeft: 10, fontWeight: 500 } : null),
          }}
        >
          {p.todo && <Chip style={{ fontSize: 12, marginRight: 8, verticalAlign: "2px" }}>Täydennä</Chip>}
          {p.text}
        </div>
      ))}
    </>
  );
}

export default function TietosuojaPage() {
  return (
    <div style={{ minHeight: "100vh", padding: "16px 16px 60px" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <div style={{ marginBottom: 22 }}>
          <a href="/" style={{ display: "inline-block", lineHeight: "44px", fontSize: 14 }}>
            &larr; Takaisin
          </a>
          <h1 style={{ ...sectionTitle, fontSize: 40, lineHeight: 1, margin: "4px 0 0", overflowWrap: "anywhere" }}>
            Tietosuojaseloste
          </h1>
          <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 15, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--muted)", marginTop: 6 }}>
            Päivitetty: 25.11.2026
          </div>
        </div>

        <Panel style={{ padding: 22 }}>
          {sections.map((s, i) => (
            <div
              key={s.title}
              style={{
                marginBottom: i === sections.length - 1 ? 0 : 22,
                ...(i === 0 ? null : { borderTop: "2px dashed var(--ink)", paddingTop: 18 }),
              }}
            >
              <h2 style={{ ...sectionTitle, fontSize: 24, marginBottom: 4 }}>{s.title}</h2>
              {s.paragraphs && <Paragraphs items={s.paragraphs} />}
              {s.blocks &&
                s.blocks.map((b) => (
                  <div key={b.heading} style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{b.heading}</div>
                    <Bullets items={b.bullets} />
                  </div>
                ))}
              {s.bullets && <Bullets items={s.bullets} />}
              {s.paragraphsAfter && <Paragraphs items={s.paragraphsAfter} />}
            </div>
          ))}
        </Panel>

        <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 18, fontStyle: "italic" }}>
          Tämä on luonnos, ei lakineuvontaa. TÄYDENNÄ-merkinnällä merkityt kohdat vaativat vielä täydennystä ennen julkaisua.
        </div>
      </div>
    </div>
  );
}
