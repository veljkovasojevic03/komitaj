// Serbian (Latin) dictionary. This is the source of truth for translation keys:
// other languages must provide the same shape (see `Dictionary` in ./index.ts).
export const sr = {
  app: {
    name: 'Komitaj',
    tagline: 'Nauči Git od nule, kroz igru.',
  },
  nav: {
    levels: 'Nivoi',
    play: 'Igra',
    sandbox: 'Peskovnik',
  },
  settings: {
    themeToLight: 'Uključi svetlu temu',
    themeToDark: 'Uključi tamnu temu',
    layout: 'Raspored',
    graphLeft: 'Graf levo',
    graphRight: 'Graf desno',
  },
  playground: {
    badge: 'Dev',
    title: 'Probni teren',
    subtitle: 'Kucaj git komande i gledaj kako se mapa menja. Ništa se ne čuva.',
    taskTitle: 'Slobodno isprobavaj',
    taskBody:
      'Ovde nema zadatka. Kreni od git init, napravi par commit-ova, grana i merge-ova i gledaj šta se dešava na mapi.',
    reset: 'Kreni ispočetka',
    moves: 'Git komandi: {count}',
  },
  graph: {
    label: 'Mapa commit-ova',
    empty: 'Još nema repozitorijuma. Otkucaj git init.',
    unborn: 'Grana {branch} još nema nijedan commit.',
    youAreHere: 'Vi ste ovde',
    detached: 'HEAD (odvojen)',
    ghost: 'Ukinuta linija',
    legendStation: 'Commit',
    legendInterchange: 'Merge commit',
    legendGhost: 'Commit van grana',
  },
  terminal: {
    label: 'Terminal',
    inputLabel: 'Komanda',
    placeholder: 'npr. git status',
    welcome: 'Dobro došao u pekaru. Otkucaj help za spisak komandi.',
  },
  files: {
    label: 'Fajlovi',
    empty: 'Folder je prazan. Napravi fajl sa touch ili echo.',
    untracked: 'nepraćen',
    modified: 'izmenjen',
    staged: 'spreman',
    conflict: 'konflikt',
    deleted: 'obrisan',
    clean: 'sačuvan',
    edit: 'Izmeni {file}',
  },
  editor: {
    label: 'Izmena fajla {file}',
    save: 'Sačuvaj',
    cancel: 'Odustani',
    hint: 'Ctrl+Enter čuva, Esc zatvara.',
  },
  explain: {
    notARepo: 'Ovaj folder još nije git repozitorijum. Prvo otkucaj git init.',
    initDone:
      'Napravljen je prazan repozitorijum. Git sada prati ovaj folder, a prva grana se zove {branch}.',
    initAgain: 'Repozitorijum već postoji. Ponovni git init ništa ne briše.',
    addDone: 'Izmene su stavljene u staging area: biće deo sledećeg commit-a.',
    addNothing: 'Nisi naveo fajl. Probaj git add ime-fajla ili git add . za sve.',
    addNoMatch: 'Fajl {file} ne postoji. Proveri ime sa ls.',
    commitDone:
      'Napravljen je commit {hash}: snimak svih fajlova iz staging area. Grana {branch} sada pokazuje na njega.',
    commitNothing: 'Nema šta da se commit-uje. Prvo izmeni fajl i dodaj ga sa git add.',
    commitEmptyMessage: 'Poruka commit-a ne sme biti prazna. Napiši kratko šta si promenio.',
    commitNeedsMessage:
      'Napiši poruku uz commit: git commit -m "Šta si promenio". Pravi git bi ovde otvorio editor.',
    noCommitsYet: 'Još nema nijednog commit-a, pa nema ni istorije za prikaz.',
    branchCreated:
      'Napravljena je grana {branch}. To je samo nova oznaka na istom commit-u; i dalje si na staroj grani.',
    branchExists: 'Grana {branch} već postoji. Izaberi drugo ime ili pređi na nju sa git switch.',
    branchInvalidName:
      'Ime grane {branch} nije dozvoljeno. Koristi slova, brojeve i crtice, bez razmaka.',
    branchNoCommits: 'Granu možeš da napraviš tek kad postoji bar jedan commit.',
    branchDeleted: 'Grana {branch} je obrisana. Commit-ovi ostaju, nestala je samo oznaka.',
    branchNotMerged:
      'Grana {branch} ima commit-ove koji nisu spojeni nigde. Ako je ipak brišeš, koristi git branch -D.',
    branchDeleteCurrent: 'Ne možeš da obrišeš granu na kojoj stojiš. Prvo pređi na drugu.',
    branchNotFound: 'Takva grana ili commit ne postoji. Spisak grana daje git branch.',
    switched: 'Prešao si na granu {branch}. Fajlovi u folderu sada izgledaju kao na toj grani.',
    switchedNew: 'Napravljena je grana {branch} i odmah si prešao na nju.',
    alreadyOnBranch: 'Već si na grani {branch}.',
    switchInvalidRef: 'Grana {ref} ne postoji. Novu granu pravi git switch -c {ref}.',
    switchLocalChanges:
      'Imaš nesačuvane izmene u fajlovima ({files}) koje bi prelazak pregazio. Prvo ih commit-uj.',
    switchUntrackedOverwritten:
      'Nepraćeni fajl ({files}) bi bio pregažen. Obriši ga, preimenuj ili ga dodaj i commit-uj.',
    checkoutNoMatch: 'Ne postoji ni grana ni commit ni fajl {ref}.',
    unknownCommand: 'Komanda {command} ne postoji u ovoj igri. Otkucaj help za spisak.',
    unknownGitCommand: 'Git ne zna komandu {command}. Možda si mislio git {suggestion}?',
    unsupported:
      'Komanda {command} još nije deo igre. Pravi git je ima, ali je ovde nećemo vežbati.',
    shellNoSuchFile: 'Fajl {file} ne postoji. Proveri ime sa ls.',
    shellInvalidName: 'Ime fajla {file} nije dozvoljeno. U igri nema foldera, samo obični fajlovi.',
    parseError: 'Komanda nije potpuna. Proveri da li si zatvorio navodnike.',
    help: 'Git: init, add, status, commit, log, branch, switch, checkout, diff, merge, revert, reset, rebase, rm. Fajlovi: touch, echo "tekst" > fajl, cat, ls, rm, clear.',
    mergeAlreadyUpToDate: 'Grana {branch} je već sadržana u tvojoj grani. Nema šta da se spoji.',
    mergeFastForward:
      'Fast-forward: tvoja grana je samo pomerena napred do {to}. Novi commit nije potreban.',
    mergeDone:
      'Napravljen je merge commit {hash} sa dva roditelja: tvoja grana i {branch} su spojene.',
    mergeConflict:
      'Konflikt! Obe grane su menjale iste linije u {files}. Otvori fajl, izaberi šta ostaje, pa git add i git commit.',
    mergeNotPossible:
      'Prvo završi merge koji je u toku: reši konflikte i commit-uj, ili git merge --abort.',
    mergeNothingToMerge: 'Ne postoji grana ili commit {ref} koji bi mogao da se spoji.',
    mergeLocalChanges: 'Imaš izmene koje bi merge pregazio ({files}). Prvo ih commit-uj.',
    mergeNoAbort: 'Nijedan merge nije u toku, pa nema šta da se prekine.',
    mergeAborted: 'Merge je prekinut. Sve je vraćeno kao pre git merge.',
    mergeConcluded: 'Merge je završen commit-om {hash}. Konflikt je rešen.',
    commitUnmerged: 'Fajlovi {files} još imaju konflikt. Reši ih i označi sa git add.',
    detached:
      'HEAD je sada odvojen: pokazuje direktno na commit {hash}, ne na granu. Commit-ovi koje ovde napraviš nemaju svoju granu.',
    detachedLeavingCommits:
      'Ostavljaš {count} commit-a bez grane. Ako ti trebaju, napravi granu: git branch ime {hash}.',
    switchNeedsDetach:
      'git switch traži granu. Za odlazak na commit {ref} koristi git switch --detach {ref}.',
    revertDone:
      'Napravljen je novi commit {hash} koji poništava izmene iz {reverted}. Istorija ostaje netaknuta.',
    revertMerge: 'Commit {hash} je merge commit; njegov revert nije deo igre.',
    revertConflictUnsupported:
      'Revert commit-a {hash} bi napravio konflikt, a to igra još ne podržava. Ništa nije promenjeno.',
    revertLocalChanges: 'Imaš necommit-ovane izmene. Prvo ih commit-uj, pa onda revert.',
    resetSoft: 'Grana je vraćena na {hash}. Izmene iz poništenih commit-ova čekaju u staging area.',
    resetMixed:
      'Grana je vraćena na {hash}. Izmene su i dalje u fajlovima, ali nisu u staging area.',
    resetHard: 'Grana i fajlovi su vraćeni na {hash}. Necommit-ovane izmene su izgubljene.',
    resetPaths: 'Fajl {files} je izvađen iz staging area. Izmene u samom fajlu ostaju.',
    resetBadRevision: 'Ne postoji commit ili fajl {ref}.',
    resetSoftInMerge: 'Usred merge-a ne može --soft reset. Koristi git merge --abort.',
    rebaseDone:
      'Commit-ovi sa grane {branch} su ponovo primenjeni na {onto}. Dobili su nove hash-eve, a istorija je sada prava linija.',
    rebaseUpToDate: 'Grana {branch} već počinje od {onto}. Rebase nije potreban.',
    rebaseFastForward: 'Grana {branch} je samo pomerena napred do {onto}.',
    rebaseBadUpstream: 'Ne postoji grana ili commit {ref}.',
    rebaseDirty: 'Imaš necommit-ovane izmene. Rebase traži čist folder: prvo commit-uj.',
    rebaseConflictUnsupported:
      'Rebase na {onto} bi napravio konflikt kod commit-a {hash}, a to igra još ne podržava. Ništa nije promenjeno.',
    badRevision: 'Ne postoji commit {ref}.',
  },
} as const
