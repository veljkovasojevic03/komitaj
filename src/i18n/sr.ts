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
    open: 'Podešavanja',
    title: 'Podešavanja',
    close: 'Zatvori',
    theme: 'Tema',
    themeSystem: 'Kao sistem',
    themeLight: 'Svetla',
    themeDark: 'Tamna',
    layout: 'Mapa commit-ova',
    graphLeft: 'Levo',
    graphRight: 'Desno',
    layoutHelp: 'Na užim ekranima mapa je uvek iznad terminala.',
    sound: 'Zvučni efekti',
    soundHelp: 'Kratki tonovi za commit, merge, konflikt i rešen nivo.',
    progress: 'Napredak',
    progressNone: 'Još nema rešenih nivoa.',
    language: 'Jezik',
    languageHelp: 'Menja sve tekstove odjednom; igra ostaje tamo gde si.',
    languageSr: 'Srpski',
    languageEn: 'English',
  },
  ref: {
    open: 'Komande',
    openLabel: 'Priručnik komandi',
    title: 'Komande',
    lead: 'Sve komande iz igre na jednom mestu: šta rade, u kom obliku se kucaju i primer sa izlazom koji daje pravi git.',
    search: 'Traži komandu',
    searchPlaceholder: 'npr. merge ili poništi',
    none: 'Nijedna komanda ne odgovara pretrazi.',
    close: 'Zatvori',
    termsTitle: 'Kako se navodi commit',
    terms:
      '`HEAD`: commit na kome se trenutno nalaziš.\n`HEAD~1`: commit pre njega, `HEAD~2`: dva pre, i tako dalje.\n`0f94510`: hash, kod commit-a; dovoljno je prvih 7 znakova.\n`main`, `jelovnik`: ime grane znači poslednji commit te grane.',
    forms: 'Oblici',
    example: 'Primer',
    warn: 'Pažnja',
    learnIn: 'Nivo {n}: {title}',
    tryIt: 'Probaj u peskovniku',
    groups: {
      start: 'Početak',
      save: 'Snimanje',
      branches: 'Grane',
      merge: 'Spajanje',
      undo: 'Poništavanje',
      history: 'Prepravljanje istorije',
      remote: 'Rad sa Depoom (GitHub)',
      shell: 'Fajlovi u terminalu',
    },
    entries: {
      init: {
        what: 'Pravi novi repozitorijum u trenutnom folderu: od tada Git prati sve promene u njemu. Radi se jednom, na početku projekta.',
        forms: '`git init`: pravi repozitorijum sa prvom granom main.',
        warn: '',
      },
      status: {
        what: 'Pokazuje stanje fajlova: šta je spremno za commit, šta je izmenjeno, a šta Git još ne prati. Najkorisnija komanda kad nije jasno šta se dešava.',
        forms:
          '`git status`: duži opis, sa savetima.\n`git status -s`: kratko, jedan red po fajlu (A dodat, M izmenjen, ?? nepraćen).',
        warn: '',
      },
      add: {
        what: 'Stavlja izmene u staging area, tj. bira šta ulazi u sledeći commit.',
        forms:
          '`git add fajl`: jedan fajl (može i više imena odjednom).\n`git add .`: sve izmene u folderu.',
        warn: '',
      },
      commit: {
        what: 'Pravi snimak svega iz staging area, sa porukom koja kaže šta je promenjeno. Grana na kojoj se nalaziš pomera se na novi commit.',
        forms:
          '`git commit -m "poruka"`: commit sa porukom; poruka sa razmacima mora pod navodnike.\n`git commit -am "poruka"`: prvo doda sve izmenjene praćene fajlove, pa napravi commit.',
        warn: '',
      },
      log: {
        what: 'Ispisuje istoriju commit-ova, od najnovijeg ka starijim.',
        forms: '`git log`: ceo opis svakog commit-a.\n`git log --oneline`: jedan red po commit-u.',
        warn: '',
      },
      diff: {
        what: 'Pokazuje šta se tačno promenilo u fajlovima, red po red: `-` je obrisan red, `+` dodat.',
        forms: '`git diff`: izmene koje još nisu u staging area.',
        warn: '',
      },
      rm: {
        what: 'Briše fajl iz foldera i odmah tu promenu stavlja u staging area.',
        forms: '`git rm fajl`: briše fajl; sledeći commit beleži brisanje.',
        warn: '',
      },
      branch: {
        what: 'Grana je ime koje pokazuje na jedan commit. Ova komanda pravi, nabraja i briše grane, ali ne prebacuje na njih.',
        forms:
          '`git branch`: spisak grana; zvezdica je trenutna.\n`git branch ime`: nova grana na trenutnom commit-u.\n`git branch -d ime`: briše granu (samo ako je spojena); `-D` briše svakako.',
        warn: '',
      },
      switch: {
        what: 'Prebacuje na drugu granu: fajlovi u folderu postaju kao na toj grani.',
        forms:
          '`git switch ime`: prelazak na granu.\n`git switch -c ime`: pravi granu i odmah prelazi na nju.\n`git switch --detach commit`: odlazak na stari commit (detached HEAD).',
        warn: '',
      },
      checkout: {
        what: 'Starija komanda koja radi više stvari: prelazi na granu, ili vodi HEAD na stari commit (detached HEAD).',
        forms:
          '`git checkout ime`: isto kao git switch ime.\n`git checkout -b ime`: isto kao git switch -c ime.\n`git checkout commit`: detached HEAD na tom commit-u.',
        warn: 'Commit-ovi napravljeni u detached HEAD stanju nemaju granu. Sačuvaj ih sa `git switch -c ime` pre nego što odeš na drugu granu.',
      },
      merge: {
        what: 'Spaja drugu granu u granu na kojoj se nalaziš. Ako trenutna grana nije išla dalje, to je fast-forward; inače nastaje merge commit sa dva roditelja.',
        forms:
          '`git merge ime`: spaja granu ime u trenutnu.\n`git merge --abort`: prekida merge sa konfliktom i vraća sve kao pre.',
        warn: '',
      },
      conflict: {
        what: 'Kad obe grane menjaju iste linije, Git zastane usred merge-a i u fajl upiše obe verzije između markera. Rešava se ručno: izmeni fajl, obriši markere, pa `git add` i `git commit`.',
        forms:
          '`<<<<<<< HEAD`: početak verzije sa tvoje grane.\n`=======`: granica između dve verzije.\n`>>>>>>> grana`: kraj verzije sa druge grane.',
        warn: 'Ne commit-uj fajl u kome su ostali markeri: Git to dozvoljava, ali je fajl onda pokvaren.',
      },
      revert: {
        what: 'Pravi novi commit koji poništava izmene nekog starog. Istorija ostaje netaknuta, pa je bezbedan i na granama koje dele drugi.',
        forms:
          '`git revert commit`: poništava izmene tog commit-a, npr. `git revert HEAD` za poslednji.',
        warn: '',
      },
      reset: {
        what: 'Vraća granu na stariji commit. Opcija određuje šta se dešava sa izmenama iz commit-ova koji su preskočeni.',
        forms:
          '`git reset --soft commit`: izmene ostaju u staging area (zgodno za spajanje commit-ova).\n`git reset commit`: isto što i `--mixed`; izmene ostaju u fajlovima, van staging area.\n`git reset --hard commit`: vraća i fajlove; necommit-ovane izmene se gube.\n`git reset fajl`: vadi fajl iz staging area, izmena u fajlu ostaje.',
        warn: '`--hard` briše necommit-ovan rad zauvek. Reset menja istoriju, zato ga koristi samo za commit-ove koji još nisu podeljeni sa drugima.',
      },
      rebase: {
        what: 'Ponovo primenjuje commit-ove trenutne grane na vrh druge grane, pa istorija postaje prava linija. Commit-ovi dobijaju nove hash-eve.',
        forms: '`git rebase grana`: premešta trenutnu granu na vrh grane grana.',
        warn: 'Rebase menja istoriju: ne radi ga na granama koje drugi već koriste.',
      },
      clone: {
        what: 'Preuzima ceo repozitorijum sa servera (Depo, u stvarnom svetu GitHub): sve commit-ove, grane i fajlove. Server se u kopiji zove origin, a njegove grane vidiš kao `origin/main`.',
        forms:
          '`git clone adresa`: pravi folder sa imenom projekta i u njega preuzima repozitorijum.\n`git clone adresa folder`: isto, u folder sa drugim imenom.',
        warn: '',
      },
      push: {
        what: 'Šalje tvoje nove commit-ove na server i tamo pomera granu. Commit-ovi koji nisu poslati postoje samo na tvom računaru.',
        forms:
          '`git push`: šalje trenutnu granu na granu koju prati.\n`git push -u origin grana`: šalje novu granu i podešava da je prati (upstream); posle je dovoljno `git push`.',
        warn: 'Ako server ima commit-ove koje ti nemaš, push se odbija (rejected). Tada prvo `git pull`, pa ponovo `git push`.',
      },
      fetch: {
        what: 'Preuzima nove commit-ove sa servera i pomera `origin/*` grane. Tvoje grane i fajlove ne dira, pa je bezbedan u svakom trenutku.',
        forms:
          '`git fetch`: preuzima novosti sa origin.\n`git merge origin/main`: posle fetch-a spaja preuzeto u trenutnu granu.',
        warn: '',
      },
      pull: {
        what: 'Fetch i merge u jednoj komandi: preuzme novosti sa servera i spoji ih u trenutnu granu.',
        forms:
          '`git pull`: preuzima i spaja granu koju trenutna grana prati.\n`git pull --no-rebase`: kad su se grane razišle, spaja ih merge commit-om.\n`git pull --rebase`: kad su se grane razišle, premešta tvoje commit-ove na vrh preuzetih.',
        warn: 'Kad i ti i server imate nove commit-ove, git traži da izabereš `--no-rebase` ili `--rebase` (ili `git config pull.rebase false` / `true`).',
      },
      remote: {
        what: 'Upravlja vezama sa serverima. Posle clone-a veza se zove origin i već je podešena.',
        forms:
          '`git remote -v`: spisak veza sa adresama.\n`git remote add origin adresa`: dodaje vezu u repozitorijum napravljen sa git init.\n`git branch -vv`: koju granu na serveru prati koja tvoja.',
        warn: '',
      },
      files: {
        what: 'Obične komande terminala za pravljenje i čitanje fajlova. Ne broje se kao potezi. Fajl možeš da izmeniš i klikom na njega u listi fajlova.',
        forms:
          '`touch fajl`: pravi prazan fajl.\n`echo "tekst" > fajl`: upisuje tekst (briše stari sadržaj).\n`echo "tekst" >> fajl`: dodaje red na kraj.\n`cat fajl`: ispisuje sadržaj.\n`ls`: spisak fajlova.\n`rm fajl`: briše fajl.\n`clear`: čisti terminal, `help`: spisak komandi.',
        warn: '',
      },
    },
  },
  phone: {
    notice:
      'Komitaj je najbolji na računaru, sa tastaturom i širokim ekranom. Na telefonu sve radi, ali mapa i terminal su tesni.',
    ok: 'U redu',
  },
  sandbox: {
    badge: 'Peskovnik',
    title: 'Peskovnik',
    subtitle: 'Slobodno vežbanje: nema cilja, a potezi se ne broje. Ništa se ne čuva.',
    taskTitle: 'Slobodno isprobavaj',
    taskBody:
      'Ovde nema zadatka. Napravi commit-ove, grane i merge-ove, izazovi konflikt ili probaj reset, i gledaj šta se dešava na mapi.',
    startLabel: 'Kreni od',
    startEmpty: 'Praznog foldera',
    startBakery: 'Sajta pekare',
    startDepo: 'Projekta na Depou',
    depoTask:
      'Kolega je postavio sajt pekare na Depo (tab Depo pored fajlova). Preuzmi ga sa `git clone {url}`, napravi commit i pošalji ga sa `git push`. Probaj i `git fetch`, `git pull` i `git switch meni`.',
    startExample: 'Primera: {name}',
    exampleTask:
      'Repozitorijum je spreman za primer iz priručnika ({name}). Probaj `{command}`, pa slobodno nastavi dalje.',
    reset: 'Kreni ispočetka',
    moves: 'Git komandi: {count}',
    open: 'Peskovnik',
  },
  graph: {
    label: 'Mapa commit-ova',
    empty: 'Još nema repozitorijuma. Otkucaj git init.',
    emptyClone:
      'Još nema repozitorijuma. Preuzmi ga sa Depoa (git clone) ili napravi novi (git init).',
    unborn: 'Grana {branch} još nema nijedan commit.',
    youAreHere: 'Vi ste ovde',
    detached: 'HEAD (odvojen)',
    ghost: 'Ukinuta linija',
    legendStation: 'Commit',
    legendInterchange: 'Merge commit',
    legendGhost: 'Commit van grana',
    legendRemote: 'Grana na Depou (stanje posle fetch/push)',
    merging: 'Merge u toku',
    mergingHelp:
      'Spajaš {theirs} u {ours}. Reši konflikte, pa git add i git commit. Odustaješ sa git merge --abort.',
  },
  terminal: {
    label: 'Terminal',
    inputLabel: 'Komanda',
    placeholder: 'npr. git status',
    welcome:
      'Ovo je terminal. Otkucaj help za spisak komandi. Tab dopunjava započetu reč, a ↑ i ↓ vraćaju ranije komande.',
    kolegaPushed:
      'U međuvremenu: Kolega šalje svoje commit-ove na Depo ({branches}). Tvoj računar za to ne zna dok ne pita Depo.',
    kolegaWorked: 'U međuvremenu: Kolega radi na svom računaru.',
    kolegaOpened: 'U međuvremenu: Kolega otvara pull request #{number} na Depou.',
    kolegaChanges:
      'Kolega pregleda pull request #{number} i traži izmene. Komentar je na Depou (Proširi).',
    kolegaApproved: 'Kolega pregleda pull request #{number} i odobrava ga (approve).',
    kolegaMerged: 'Kolega spaja pull request #{number} dugmetom Merge na Depou.',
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
    tabsLabel: 'Fajlovi i Depo',
  },
  depo: {
    brand: 'Depo',
    note: 'Depo je naš GitHub u igri: server na kom tim čuva zajednički repozitorijum.',
    noteShort: 'Depo je naš GitHub u igri.',
    expand: 'Proširi',
    mapLabel: 'Mapa commit-ova na Depou',
    empty:
      'Repozitorijum na Depou je još prazan. Prvi commit-ovi stižu sa git push -u origin main.',
    branches: 'Grane:',
    latest: 'Poslednji commit:',
    cloneUrl: 'Adresa za git clone:',
    default: 'glavna',
    files: 'Fajlovi na grani {branch}',
    history: 'Istorija ({count})',
    repo: 'Repozitorijum:',
    openPulls: 'Otvoreni pull request-ovi:',
    sections: 'Delovi Depoa',
    code: 'Kod',
    pulls: 'Pull request-ovi ({count})',
    fork: 'Fork',
    forkOf: 'Kopija (fork) repozitorijuma {url}',
    pullsIn: 'Pull request-ovi u {repo}',
    newPull: 'Novi pull request',
    allPulls: 'Svi pull request-ovi',
    noPulls: 'Još nema pull request-ova.',
    fromBranch: 'Iz grane',
    intoBranch: 'U granu',
    pullTitle: 'Naslov',
    newPullHelp:
      'Pull request je molba timu: „pogledajte ovu granu i spojite je“. Grana mora prvo da bude na Depou (git push).',
    createPull: 'Napravi pull request',
    wantsToMerge: '{author} želi da spoji {head} u {base}.',
    pullCommits: 'Commit-ovi ({count})',
    reviews: 'Pregledi',
    merge: 'Merge pull request',
    ownerMerges: 'Spaja vlasnik repozitorijuma ({owner}).',
    state: {
      open: 'otvoren',
      merged: 'spojen',
    },
    verdict: {
      approve: 'odobrava',
      changes: 'traži izmene',
    },
    status: {
      mergeable: 'Nema konflikata: {head} može da se spoji u {base}.',
      conflict:
        'Grana {head} ima konflikt sa {base}, pa dugme Merge ne radi. Reši ga na svom računaru: spoji {base} u svoju granu, reši konflikt i pošalji push.',
      needsReview: 'Pre spajanja je potreban pregled: bar jedno odobrenje (approve).',
      changesRequested:
        'Pregled traži izmene. Popravi ih na grani {head} i pošalji push; pull request se sam ažurira.',
      merged: 'Spojen u {base}. Na svom računaru ga dovuci sa git pull.',
    },
    errors: {
      noRepo: 'Taj repozitorijum ne postoji na Depou.',
      noBranch: 'Grana nije na Depou. Prvo je pošalji sa git push.',
      nothingToCompare:
        'Nema šta da se spoji: grana nema nijedan commit koji nije već u ciljnoj grani.',
      alreadyOpen: 'Za ovu granu već postoji otvoren pull request.',
      noPull: 'Taj pull request ne postoji.',
      notOpen: 'Pull request je već spojen.',
      conflict: 'Ima konflikt: reši ga na svom računaru, pa pošalji push.',
      needsReview: 'Još nema odobrenja, ili pregled traži izmene.',
      notAllowed: 'Samo vlasnik repozitorijuma može da spoji pull request.',
      ownRepo: 'Ovo je već tvoj repozitorijum; fork pravi kopiju tuđeg.',
      forkExists: 'Kopija (fork) već postoji.',
    },
  },
  editor: {
    label: 'Izmena fajla {file}',
    save: 'Sačuvaj',
    cancel: 'Odustani',
    hint: 'Ctrl+Enter čuva, Esc zatvara.',
    conflictHelp:
      'Ovaj fajl ima konflikt. Ostavi redove koji treba da ostanu i obriši sva tri markera, pa sačuvaj.',
    ours: 'tvoja grana (HEAD)',
    theirs: 'druga grana ({branch})',
    markersLeft: 'Markera konflikta još ima: {count}.',
    markersGone: 'Nema više markera. Sačuvaj, pa git add {file}.',
  },
  home: {
    lead: 'Kucaš prave git komande, a mapa ti pokazuje šta se dešava u repozitorijumu. Bez instalacije i bez naloga.',
    story:
      'Priča: Vesna, vlasnica pekare „Kifla“, želi sajt za svoju radnju. Posao je tvoj, a Git će pamtiti svaki korak.',
    start: 'Počni od prvog nivoa',
    continue: 'Nastavi: {title}',
    replay: 'Igraj ispočetka',
    allLevels: 'Svi nivoi',
    sandbox: 'Peskovnik: slobodno vežbanje',
    reference: 'Komande: priručnik sa primerima',
    progress: 'Rešeno {done} od {total} nivoa',
  },
  select: {
    title: 'Nivoi',
    lead: 'Preporučeni redosled je odozgo nadole, ali možeš da otvoriš bilo koji nivo.',
    number: 'Nivo {n}',
    unsolved: 'Nije rešen',
    stagesDone: 'Rešeno etapa: {done} od {count}',
    resetProgress: 'Obriši napredak',
    resetConfirm: 'Zvezdice sa svih nivoa biće obrisane.',
    resetYes: 'Obriši',
    resetNo: 'Odustani',
    storageOff:
      'Ovaj pregledač ne dozvoljava čuvanje, pa se napredak neće zapamtiti kad zatvoriš stranicu.',
  },
  level: {
    number: 'Nivo {n}',
    back: 'Svi nivoi',
    storyTitle: 'Priča',
    conceptTitle: 'Šta je ovo',
    analogyTitle: 'Kao u životu',
    startMap: 'Ovako repozitorijum izgleda na početku.',
    playMap: 'Tvoj repozitorijum',
    start: 'Kreni',
    taskTitle: 'Zadatak',
    goalTitle: 'Cilj',
    goalOpen: 'Uvećaj ciljnu mapu',
    goalDialog: 'Ovako treba da izgleda na kraju',
    goalOnDepo: 'Na Depou, u {repo}:',
    goalNoRepo: 'Na kraju: repozitorijum bez commit-ova, na grani main.',
    close: 'Zatvori',
    hint: 'Savet',
    hintNext: 'Sledeći savet',
    hintStep: 'Savet {n} od 3',
    hintCap2: 'Ovaj savet spušta maksimum na 2 zvezdice.',
    hintCap1: 'Ovaj savet otkriva rešenje i spušta maksimum na 1 zvezdicu.',
    hintSolution: 'Uradi redom (poruke commit-ova možeš da promeniš):',
    depoStep: {
      openPull: '[Depo] Proširi → Pull request-ovi → Novi pull request: iz {head} u {base}',
      mergePull: '[Depo] Proširi → Pull request-ovi → #{number} → Merge pull request',
      fork: '[Depo] Proširi → Fork ({repo})',
      review: '[Depo] pregled pull request-a #{number}',
    },
    moves: 'Potezi: {count}',
    movesGoal: 'Potezi: {count} / {optimal}',
    movesHelp: 'Broje se samo uspešne git komande. Za 3 zvezdice: najviše {optimal}.',
    restart: 'Kreni nivo ispočetka',
    stars: 'Zvezdice: {count} od 3',
    doneTitle: 'Nivo rešen!',
    doneMoves: 'Git komandi: {count}. Najkraće rešenje: {optimal}.',
    learnedTitle: 'Ukratko',
    realTitle: 'Na tvom računaru',
    next: 'Sledeći nivo',
    retry: 'Igraj ponovo',
    lastLevel:
      'To je bio poslednji nivo. Sada znaš Git i rad sa Depoom. Ostaje završni projekat: radni dan u pekari, u kome se sve to koristi zajedno.',
    toProject: 'Završni projekat',
    notFound: 'Taj nivo ne postoji.',
    markersCommitted:
      'U fajlovima su ostali markeri konflikta (<<<<<<<, =======, >>>>>>>). Pravi git bi to dozvolio, ali sajt bi bio pokvaren. Kreni nivo ispočetka i obriši markere pre git add.',
  },
  project: {
    badge: 'Projekat',
    title: 'Radni dan u pekari',
    summary: 'sve komande zajedno',
    card: 'Sve linije vode ovde: ono što je naučeno u nivoima, zajedno u jednom radnom danu u timu, u {count} etapa.',
    terminus: 'Završna stanica',
    stripLabel: 'Rešeno etapa: {done} od {count}',
    cta: {
      start: 'Kreni na završnu stanicu',
      continue: 'Nastavi od etape {n}',
      again: 'Igraj ponovo',
    },
    story:
      'Pekara uvodi novu ponudu: torte po porudžbini. Posao ide kao u pravom timu: preuzimaš projekat sa Depoa, radiš na svojoj grani, šalješ pull request i kolega ga pregleda. Usput stiže konflikt, a na kraju i greška koju treba poništiti.',
    how: 'Projekat ima {count} etapa. Svaka ima svoj zadatak, tri saveta i red „Zašto sada“. Napredak se čuva posle svake etape, a „Počni ponovo“ vraća samo etapu u kojoj si. Svaka etapa kreće od urednog stanja projekta, pa poruke commit-ova iz ranijih etapa mogu da budu malo drugačije od otkucanih. Zvezdice se dobijaju za ceo projekat.',
    stagesTitle: 'Etape',
    stage: 'Etapa {n} od {count}',
    stageShort: 'Etapa {n}',
    status: {
      done: 'rešena',
      next: 'na redu',
      locked: 'čeka',
    },
    start: 'Kreni od etape {n}',
    open: 'Otvori etapu {n}: {title}',
    why: 'Zašto sada',
    stageDoneTitle: 'Etapa rešena!',
    stageMoves: 'Git komandi: {count} (najmanje: {optimal}).',
    nextStage: 'Sledeća etapa',
    retryStage: 'Ponovi etapu',
    allStages: 'Sve etape',
    doneTitle: 'Radni dan je gotov!',
    doneMoves: 'Ukupno git komandi: {count} (najmanje: {optimal}).',
    learned:
      'Radni dan u timu: clone ili pull, grana, commit-ovi, push, pull request, pregled, Merge, pull.\nKonflikt se rešava na svojoj grani, pre spajanja.\nGreška na zajedničkoj grani se poništava sa revert, ne sa reset.\nSpojene grane se brišu i lokalno i na serveru.',
    real: 'Ovako izgleda i pravi radni dan sa GitHub-om. Jedina veća razlika: tamo uz pull request često rade i automatske provere (testovi), pre nego što dugme Merge postane zeleno.',
    restart: 'Kreni etapu ispočetka',
    stages: {
      jutro: {
        title: 'Jutro: preuzmi projekat',
        task: 'Na računaru još nema projekta. Preuzmi ga sa Depoa: `git clone https://depo.komitaj/kifla/pekara.git`.',
        hint1: 'Projekat sa servera se preuzima jednom komandom, koja napravi i folder.',
        hint2: '`git clone` i adresa sa Depoa (Tab je dopunjava).',
        why: 'Rad počinje od najnovijeg stanja sa servera; posle clone-a je cela istorija na tvom računaru.',
      },
      grana: {
        title: 'Grana za torte',
        task: 'Napravi granu `torte` i pređi na nju. Na njoj napravi fajl torte.txt sa tekstom `Torte po porudžbini` i snimi ga u commit.',
        hint1: 'Jedna komanda pravi granu i prelazi na nju. Zatim fajl, add i commit.',
        hint2:
          '`git switch -c torte`, `echo "Torte po porudžbini" > torte.txt`, `git add torte.txt`, `git commit -m "Torte po porudžbini"`.',
        why: 'Novi posao ide na svoju granu: main ostaje ispravan, i na sajtu, dok torte nisu spremne.',
      },
      cena: {
        title: 'Cena torte',
        task: 'Na grani torte dodaj red `torta 1500` na kraj fajla cene.txt i snimi izmenu u commit.',
        hint1: 'Fajl koji Git već prati može da se doda i snimi jednom komandom (`-a`).',
        hint2: '`echo "torta 1500" >> cene.txt`, pa `git commit -am "Cena torte"`.',
        why: 'Mali, odvojeni commit-ovi: svaki kaže jednu stvar, pa se lako pregleda i po potrebi poništi.',
      },
      predlog: {
        title: 'Na Depo i na pregled',
        task: 'Pošalji granu torte na Depo tako da je prati (`-u`), pa na Depou otvori pull request iz torte u main.',
        hint1:
          'Nova grana mora prvo na server, sa `-u`, da bi kasnije bio dovoljan običan push. Pull request se pravi na Depou (Proširi, Pull request-ovi).',
        hint2: '`git push -u origin torte`, pa na Depou Novi pull request iz torte u main.',
        why: 'U main na Depou ništa ne ulazi bez pregleda, a pregled počinje pull request-om.',
        review: 'Dobro izgleda! Dopiši u torte.txt i rok: red „Rok: dva dana“.',
      },
      ispravka: {
        title: 'Ispravka posle pregleda',
        task: 'Kolega u pregledu traži izmenu (komentar je na Depou). Dodaj red `Rok: dva dana` na kraj fajla torte.txt, snimi commit i pošalji ga.',
        hint1:
          'Izmena ide na istu granu. Pull request prati granu, pa se posle push-a sam ažurira.',
        hint2: '`echo "Rok: dva dana" >> torte.txt`, `git commit -am "Rok za torte"`, `git push`.',
        why: 'Pregled je razgovor: popravka je samo još jedan commit na istoj grani.',
        review: 'Sad je sve tu. Odobravam.',
      },
      konflikt: {
        title: 'Kolega je menjao main',
        task: 'Kolega je u međuvremenu na main dodao pitu, u isti fajl i na isto mesto, pa pull request ima konflikt. Na grani torte spoji najnoviji main, reši konflikt tako da ostanu sve tri cene (kifla, pita, torta) i pošalji granu.',
        hint1:
          'Prvo preuzmi novi main sa Depoa, pa ga spoji u svoju granu. U konfliktu zadrži oba nova reda.',
        hint2:
          '`git fetch`, `git merge origin/main`, u cene.txt ostavi redove `kifla 60`, `pita 300` i `torta 1500` (bez markera), pa `git add cene.txt`, `git commit -m "Spojen main"` i `git push`.',
        why: 'Konflikt rešava onaj ko zna šta treba da ostane, na svom računaru i pre spajanja.',
      },
      spajanje: {
        title: 'Spajanje',
        task: 'Pull request je odobren i više nema konflikata. Spoji ga dugmetom Merge na Depou.',
        hint1: 'Na Depou: Proširi, Pull request-ovi, pa pull request #1.',
        hint2: 'Klikni Merge pull request.',
        why: 'Tek posle pregleda i bez konflikata posao ulazi u main, za ceo tim.',
      },
      osvezi: {
        title: 'Svež main',
        task: 'Merge se desio na Depou, a tvoj računar to još ne zna. Pređi na main i dovuci najnovije stanje.',
        hint1: 'Prvo na granu main, pa jedna komanda koja preuzme i spoji.',
        hint2: '`git switch main`, pa `git pull`.',
        why: 'Posle spajanja na serveru lokalni main se osvežava pull-om, da sledeći posao krene od najnovijeg.',
      },
      greska: {
        title: 'Greška na sajtu',
        task: 'Kolega je poslao nove cene sa greškom: kifla košta 600 umesto 60. Preuzmi taj commit, poništi ga novim commit-om (revert) i pošalji ispravku na Depo.',
        hint1:
          'Greška je već na Depou i drugi je imaju, pa se istorija ne prepravlja: pravi se novi commit koji je poništava.',
        hint2: '`git pull`, `git revert HEAD`, pa `git push`.',
        why: 'Na zajedničkoj grani nema reset-a: revert ispravlja grešku bez menjanja istorije koju drugi već imaju.',
      },
      ciscenje: {
        title: 'Čišćenje grana',
        task: 'Grana torte je spojena i više ne treba. Obriši je na svom računaru i na Depou.',
        hint1:
          'Lokalna grana se briše sa `git branch -d`, a grana na serveru push-om sa `--delete`.',
        hint2: '`git branch -d torte`, pa `git push origin --delete torte`.',
        why: 'Spojene grane se brišu da spisak ostane pregledan; njihovi commit-ovi ostaju u main.',
      },
    },
  },
  levels: {
    init: {
      title: 'Folder koji pamti',
      summary: 'git init',
      story:
        'Vesna je poslala tekst za početnu stranicu i fajl index.html je već u folderu pekara. Pre nego što kreneš dalje, hoćeš da Git pamti svaku promenu.',
      concept:
        'Git je program koji pamti istoriju jednog foldera. Folder koji Git prati zove se repozitorijum (kraće: repo). Git ne prati ništa dok mu to ne kažeš: `git init` pravi skriveni folder .git u kome čuva celu istoriju. Tvoji fajlovi ostaju gde su.',
      analogy:
        'Kao kad u radnju doneseš praznu svesku za dnevnik: zapisa još nema, ali sada postoji mesto gde će se pisati.',
      task: 'Pretvori folder pekara u Git repozitorijum.',
      hint1: 'Repozitorijum se pravi jednom, na početku projekta. Komanda počinje sa git.',
      hint2: 'Koristi komandu `git init`.',
      learned:
        '`git init` pravi novi repozitorijum u folderu u kome se nalaziš.\nOd tada Git prati folder, ali još nema nijedan snimak (commit).\nPrva grana se zove main.',
      real: 'Otvori terminal u folderu projekta i otkucaj isto. Ako Git napiše master umesto main, to je samo starije podrazumevano ime. Ovo ga jednom zauvek menja: git config --global init.defaultBranch main',
      realCode:
        '$ cd pekara\n$ git init\nInitialized empty Git repository in /home/ti/pekara/.git/',
    },
    add: {
      title: 'Šta ide u snimak',
      summary: 'git add, git status',
      story:
        'U folderu su sada dva fajla: početna stranica index.html i cenovnik cene.txt. Vesna želi da oba budu u prvom snimku sajta.',
      concept:
        'Pre snimanja Git želi da zna šta tačno ulazi u snimak. Za to služi staging area: mesto gde slažeš izmene za sledeći commit. `git add` stavlja fajl u staging area, a `git status` pokazuje šta je spremno, šta je izmenjeno i šta Git još ne prati.',
      analogy:
        'Kao kad slikaš torte za katalog: prvo na sto poslažeš one koje ulaze u sliku, pa tek onda škljocneš. Staging area je taj sto.',
      task: 'Pogledaj stanje sa `git status`, pa stavi index.html i cene.txt u staging area.',
      hint1:
        'Prvo saznaj šta Git vidi u folderu. Fajlove koje još ne prati zove "untracked". Jedna komanda ih stavlja u staging area, i prima više fajlova odjednom.',
      hint2:
        'Otkucaj `git status`, pa `git add` sa imenima oba fajla. Može i `git add .`, što dodaje sve fajlove u folderu.',
      learned:
        '`git status` pokazuje stanje fajlova: nepraćene, izmenjene i one spremne za commit.\n`git add fajl` stavlja fajl u staging area, a `git add .` dodaje sve.\nStaging area još nije snimak: snimak pravi tek commit.',
      real: 'Na računaru `git status` izgleda isto. Pokreći ga često: on je tvoj pogled na stanje repozitorijuma.',
      realCode:
        '$ git status\nOn branch main\n\nNo commits yet\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tcene.txt\n\tindex.html\n\n$ git add index.html cene.txt',
    },
    commit: {
      title: 'Prvi snimak',
      summary: 'git commit, git log',
      story:
        'Oba fajla čekaju u staging area i vreme je za prvi snimak sajta. Odmah zatim Vesna javlja: kifla od danas košta 60 dinara.',
      concept:
        'Commit je snimak svih fajlova iz staging area, uz poruku koja kaže šta je promenjeno. Svaki commit pamti koji je commit bio pre njega, i tako nastaje istorija. Na mapi je svaki commit jedna stanica. `git log` ispisuje istoriju, od najnovijeg ka starijim.',
      analogy:
        'Commit je kao fotografija u albumu sa natpisom ispod: uvek možeš da pogledaš kako je sve izgledalo tog dana.',
      task: 'Napravi commit, npr. `git commit -m "Prva verzija sajta"`. Zatim promeni cenu sa `echo "kifla 60" > cene.txt` (ili klikni na fajl i izmeni ga), dodaj izmenu i napravi drugi commit. Na kraju pogledaj istoriju sa `git log`.',
      hint1:
        'Svaka izmena ide istim putem: izmeni fajl, stavi ga u staging area, napravi commit. Commit uvek traži poruku.',
      hint2:
        '`git commit -m "poruka"` pravi snimak, `git add cene.txt` dodaje izmenjen fajl, a `git log` pokazuje istoriju.',
      learned:
        '`git commit -m "poruka"` pravi snimak svega iz staging area.\nRad uvek ide u krug: izmeni, `git add`, `git commit`.\n`git log` pokazuje istoriju, a `git log --oneline` je kraća verzija.',
      real: 'Na računaru je isto. Svaki commit dobija svoj kod (hash), pa će tvoji kodovi biti drugačiji od ovih.',
      realCode:
        '$ git commit -m "Prva verzija sajta"\n[main (root-commit) c3d840c] Prva verzija sajta\n 2 files changed, 2 insertions(+)\n create mode 100644 cene.txt\n create mode 100644 index.html\n$ git add cene.txt\n$ git commit -m "Kifla 60 dinara"\n[main 7365427] Kifla 60 dinara\n 1 file changed, 1 insertion(+), 1 deletion(-)\n$ git log --oneline\n7365427 Kifla 60 dinara\nc3d840c Prva verzija sajta',
    },
    branch: {
      title: 'Nova linija',
      summary: 'git branch, git switch',
      story:
        'Vesna želi stranicu sa jelovnikom, ali tek kad bude gotova. Dok radiš na njoj, sajt na grani main mora da ostane netaknut.',
      concept:
        'Grana je samo ime koje pokazuje na jedan commit. Kad napraviš commit, ime trenutne grane se pomeri na njega. `git branch ime` pravi novu granu tamo gde stojiš, a `git switch ime` te prebacuje na nju. HEAD pokazuje na kojoj si grani: na mapi je to oznaka „Vi ste ovde“.',
      analogy:
        'Grane su kao linije gradskog prevoza koje kreću sa iste stanice: svaka dalje ide svojim putem, a stare stanice ostaju zajedničke.',
      task: 'Napravi granu jelovnik i pređi na nju. Tamo napravi fajl jelovnik.html (npr. `echo "Jelovnik" > jelovnik.html`) i snimi ga u commit. Grana main treba da ostane gde je bila.',
      hint1:
        'Prvo napravi granu i pređi na nju, pa tek onda radi commit. Tako se pomera nova grana, a main ostaje na mestu.',
      hint2:
        '`git branch jelovnik`, pa `git switch jelovnik`. Zatim napravi fajl, `git add` i `git commit`.',
      learned:
        'Grana je ime na commit-u, pa je pravljenje grane brzo i ništa ne košta.\n`git branch ime` pravi granu, `git switch ime` prelazi na nju, a `git switch -c ime` radi oba odjednom.\nCommit pomera samo granu na kojoj stojiš (HEAD).\nStarija komanda `git checkout ime` takođe prelazi na granu.',
      real: 'Na računaru isto. Spisak grana daje `git branch`, a zvezdica označava onu na kojoj si.',
      realCode:
        '$ git branch jelovnik\n$ git switch jelovnik\nSwitched to branch \'jelovnik\'\n$ git add jelovnik.html\n$ git commit -m "Stranica sa jelovnikom"\n[jelovnik 375d97d] Stranica sa jelovnikom\n 1 file changed, 1 insertion(+)\n create mode 100644 jelovnik.html\n$ git branch\n* jelovnik\n  main',
    },
    'fast-forward': {
      title: 'Jelovnik ide na sajt',
      summary: 'git merge (fast-forward)',
      story:
        'Vesni se jelovnik dopao. Sada ga treba preneti na main, granu sa koje sajt ide u javnost.',
      concept:
        '`git merge ime` spaja drugu granu u granu na kojoj stojiš. Ako main nije išao dalje otkad je grana napravljena, Git nema šta da spaja: samo pomeri main napred, do poslednjeg commit-a te grane. To se zove fast-forward i ne pravi novi commit.',
      analogy:
        'Kao kad voz sa sporedne linije nastavi pravo: nova stanica ne treba, samo se tabla „main“ prenese napred.',
      task: 'Pređi na granu main i spoji u nju granu jelovnik.',
      hint1:
        'Merge uvlači drugu granu u onu na kojoj stojiš. Zato prvo moraš da budeš na grani main.',
      hint2: '`git switch main`, pa `git merge jelovnik`.',
      learned:
        '`git merge ime` spaja granu ime u trenutnu granu.\nFast-forward: ako trenutna grana nije išla dalje, Git je samo pomeri napred.\nGrana jelovnik i posle merge-a postoji. Ako ti ne treba, brišeš je sa `git branch -d jelovnik`.',
      real: 'Na računaru isto. Reč Fast-forward u izlazu znači da novi commit nije napravljen.',
      realCode:
        "$ git switch main\nSwitched to branch 'main'\n$ git merge jelovnik\nUpdating 7365427..375d97d\nFast-forward\n jelovnik.html | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 jelovnik.html",
    },
    merge: {
      title: 'Dve linije, jedna stanica',
      summary: 'git merge (merge commit)',
      story:
        'Na grani akcija čeka najava vikend popusta. U međuvremenu je na main stiglo novo radno vreme pekare. Obe izmene treba da budu na sajtu.',
      concept:
        'Kad su obe grane išle dalje, fast-forward nije moguć. Git tada nađe njihovog zajedničkog pretka, uporedi šta je svaka grana promenila i napravi merge commit: novi commit sa dva roditelja. Na mapi je to presedna stanica u kojoj se dve linije spajaju.',
      analogy:
        'Kao presedna stanica: putnici sa dve linije stižu na isto mesto i odatle nastavljaju zajedno.',
      task: 'Stojiš na grani main. Spoji u nju granu akcija.',
      hint1: 'Izmene se uvlače u granu na kojoj stojiš. Ovde je to main, a na njoj si već.',
      hint2: '`git merge akcija`. Poruku merge commit-a Git piše sam.',
      learned:
        'Ako su obe grane išle dalje, `git merge` pravi merge commit sa dva roditelja.\nIzmene u različitim fajlovima, ili u različitim delovima istog fajla, Git spaja sam.\nKad obe grane menjaju iste linije, nastaje konflikt. To dolazi u sledećim nivoima.',
      real: 'Na računaru Git ovde otvori editor sa porukom "Merge branch \'akcija\'". Sačuvaj i zatvori ga i merge je gotov. Sa `git merge akcija -m "poruka"` editor se ne otvara.',
      realCode:
        "$ git merge akcija\nMerge made by the 'ort' strategy.\n akcija.txt | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 akcija.txt\n$ git log --oneline --graph\n*   c00fef3 Merge branch 'akcija'\n|\\\n| * 135febf Najava vikend akcije\n* | 0a92be3 Radno vreme\n|/\n* 0f94510 Prva verzija sajta",
    },
    conflict: {
      title: 'Ko je u pravu?',
      summary: 'merge konflikt',
      story:
        'Kolega Luka je na svojoj grani luka stavio cenu kifle 55 dinara, a Vesna je tebi rekla 60. Obe izmene su u istoj liniji, pa Git ne zna koju da zadrži. Vesna presuđuje: važi 60.',
      concept:
        'Konflikt nastaje kad obe grane promene iste linije istog fajla. Git tada zastane usred merge-a i u fajl upiše obe verzije, između markera: od `<<<<<<<` do `=======` je verzija sa tvoje grane (HEAD), a od `=======` do `>>>>>>>` verzija sa druge grane. Ti odlučuješ šta ostaje: izmeni fajl i obriši markere, a `git add` i `git commit` završavaju merge.',
      analogy:
        'Kao kad dva konobara na istu tablu napišu različite cene: neko mora da obriše pogrešnu i ostavi jednu.',
      task: 'Spoji granu luka u main. Kad nastane konflikt, otvori cene.txt (klik na fajl), ostavi redove `kifla 60` i `burek 200`, obriši markere i sačuvaj. Zatim `git add cene.txt` i `git commit -m "poruka"`.',
      hint1:
        'Konflikt nije greška: Git samo čeka tvoju odluku. Na kraju u fajlu ne sme ostati nijedan red sa `<<<<<<<`, `=======` ili `>>>>>>>`.',
      hint2:
        '`git merge luka`, pa u editoru ostavi samo redove kifla 60 i burek 200. Na kraju `git add cene.txt` i `git commit -m "Spojene cene"`.',
      learned:
        'Konflikt nastaje kad dve grane menjaju iste linije.\nGit upisuje obe verzije između markera `<<<<<<<`, `=======` i `>>>>>>>`.\nRešavanje: izmeni fajl, obriši markere, `git add`, pa `git commit`.\nAko se predomisliš usred merge-a, `git merge --abort` vraća sve kao pre.',
      real: 'Na računaru fajl otvaraš u svom editoru; VS Code nudi i dugmad za izbor verzije. Za vreme konflikta `git status` pokazuje koji fajlovi čekaju rešenje.',
      realCode:
        '$ git merge luka\nAuto-merging cene.txt\nCONFLICT (content): Merge conflict in cene.txt\nAutomatic merge failed; fix conflicts and then commit the result.\n$ cat cene.txt\n<<<<<<< HEAD\nkifla 60\n=======\nkifla 55\n>>>>>>> luka\nburek 200\n$ git add cene.txt\n$ git commit -m "Spojene cene, kifla 60"\n[main 229c660] Spojene cene, kifla 60',
    },
    revert: {
      title: 'Ispravka, ne brisanje',
      summary: 'git revert',
      story:
        'Greška! Na sajtu je objavljena akcija „sve za 1 dinar“. Sajt je javan i istoriju već imaju i drugi, pa je ne prepravljaš, nego dodaješ ispravku. Radno vreme, dodato posle akcije, mora da ostane.',
      concept:
        '`git revert` pravi novi commit koji radi suprotno od nekog starog: šta je stari dodao, revert briše, i obrnuto. Stari commit ostaje u istoriji, pa se uvek vidi šta se desilo. Commit navodiš hash-om ili relativno: `HEAD~1` je commit pre poslednjeg.',
      analogy:
        'Kao ispravka u novinama: ne skupljaš stare primerke, nego u sledećem broju objaviš „ispravka greške sa strane 3“.',
      task: 'Poništi commit "Akcija za vikend" pomoću `git revert`, tako da commit "Radno vreme" ostane.',
      hint1:
        'Revert ne briše commit, već dodaje novi. Treba samo da mu kažeš koji commit poništava, a to je onaj pre poslednjeg.',
      hint2:
        '`git revert HEAD~1`, ili `git revert` sa hash-om commit-a "Akcija za vikend" sa mape.',
      learned:
        '`git revert commit` pravi novi commit koji poništava izmene starog.\nIstorija se ne menja, pa je revert bezbedan i na grani koju dele drugi.\n`HEAD~1` znači „jedan commit pre HEAD“, `HEAD~2` dva pre, i tako dalje.',
      real: 'Na računaru git otvori editor sa porukom "Revert ...". Sačuvaj i zatvori ga, ili dodaj `--no-edit` da se editor ne otvara.',
      realCode:
        '$ git revert HEAD~1\n[main e0ebff3] Revert "Akcija za vikend"\n Date: Thu Jan 15 10:03:00 2026 +0100\n 1 file changed, 1 deletion(-)\n delete mode 100644 akcija.txt',
    },
    detached: {
      title: 'Šetnja kroz prošlost',
      summary: 'git checkout (detached HEAD)',
      story:
        'Vesna se seća starog naslova sajta i želi da proba njegovu doradu, ali tako da main ostane kakav je. Prvo treba otići na prvi commit.',
      concept:
        'Obično HEAD pokazuje na granu. `git checkout` sa commit-om (hash ili `HEAD~2`) vodi HEAD direktno na taj commit: to je „detached HEAD“. Tada možeš da gledaš stare fajlove, pa i da praviš commit-ove, ali oni nemaju granu. Ako ih želiš sačuvati, napravi granu sa `git switch -c ime`.',
      analogy:
        'Kao odlazak na staru stanicu van linije: možeš tamo da prošetaš, ali ako napraviš novu prugu, daj joj ime, inače je niko neće naći.',
      task: 'Idi na prvi commit sa `git checkout HEAD~2`. Promeni naslov: `echo "Pekara Kifla, od 1985." > index.html`, pa napravi commit. Na kraju sačuvaj taj commit u novoj grani stari-naslov.',
      hint1:
        '`HEAD~2` je commit dva koraka pre trenutnog. Grana koju napraviš posle commit-a u detached HEAD stanju odmah ga „pokupi“.',
      hint2:
        '`git checkout HEAD~2`, izmeni fajl, `git commit -am "poruka"` (`-a` sam doda izmenjene fajlove), pa `git switch -c stari-naslov`.',
      learned:
        '`git checkout commit` vodi HEAD na stari commit: to je detached HEAD.\nCommit-ovi u tom stanju nemaju granu; čuvaš ih sa `git switch -c ime`.\nNa granu se vraćaš sa `git switch main`.\nNovija komanda za odlazak na commit je `git switch --detach commit`.',
      real: 'Na računaru git ispisuje dugo upozorenje o detached HEAD stanju. Ne plaši se: kaže isto što i ovde, samo na engleskom.',
      realCode:
        "$ git checkout HEAD~2\nNote: switching to 'HEAD~2'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n...\nHEAD is now at 34d9520 Prva verzija sajta\n$ git commit -am \"Stari naslov sa godinom\"\n[detached HEAD 89561a5] Stari naslov sa godinom\n 1 file changed, 1 insertion(+), 1 deletion(-)\n$ git switch -c stari-naslov\nSwitched to a new branch 'stari-naslov'",
    },
    'reset-soft': {
      title: 'Dva commit-a u jedan',
      summary: 'git reset --soft',
      story:
        'Stranica sa kontaktom je snimljena u dva sitna commit-a. Pre nego što iko vidi istoriju, hoćeš da to bude jedan uredan commit.',
      concept:
        '`git reset` pomera granu unazad, na stariji commit. Sa `--soft` se fajlovi i staging area ne diraju: izmene iz preskočenih commit-ova čekaju spremne za novi commit. Stari commit-ovi ne nestaju odmah, ali ih više ne vidi nijedna grana (na mapi su sivi).',
      analogy: 'Kao da dva poluprazna paketa raspakuješ na sto i sve spakuješ u jedan.',
      task: 'Vrati main dva commit-a unazad sa `git reset --soft HEAD~2`, pa sve izmene snimi u jedan commit.',
      hint1: 'Posle `--soft` reset-a izmene su već u staging area, pa treba samo jedan commit.',
      hint2: '`git reset --soft HEAD~2`, pa `git commit -m "Stranica sa kontaktom"`.',
      learned:
        '`git reset --soft commit`: grana ide unazad, izmene ostaju u staging area.\n`git reset commit` (to je `--mixed`): izmene ostaju u fajlovima, ali van staging area.\nReset menja istoriju: koristi ga samo za commit-ove koji još nisu podeljeni sa drugima.',
      real: 'Na računaru `git reset --soft` ne ispisuje ništa. Rezultat proveri sa `git log --oneline`.',
      realCode:
        '$ git reset --soft HEAD~2\n$ git commit -m "Stranica sa kontaktom"\n[main e9d6f4e] Stranica sa kontaktom\n 1 file changed, 2 insertions(+)\n create mode 100644 kontakt.txt\n$ git log --oneline\ne9d6f4e (HEAD -> main) Stranica sa kontaktom\n0f94510 Prva verzija sajta',
    },
    'reset-hard': {
      title: 'Baci probu',
      summary: 'git reset --hard',
      story:
        'Roze pozadina se Vesni nije dopala, a ni naslov sa uzvicima koji još nije ni snimljen. Sve to treba baciti i vratiti se na prvu verziju sajta.',
      concept:
        '`git reset --hard` vraća granu na stariji commit i uz to prepisuje staging area i fajlove tim snimkom. Sve necommit-ovane izmene u praćenim fajlovima nestaju. To je komanda koja zaista briše rad, zato je koristi pažljivo.',
      analogy: 'Kao kad pocepaš skicu i kreneš od poslednje čiste kopije.',
      task: 'Vrati se na commit "Prva verzija sajta", tako da nestanu i commit sa roze pozadinom i izmena u index.html.',
      hint1:
        'Treba ti reset koji dira i granu, i staging area, i fajlove. Ciljni commit je onaj pre poslednjeg.',
      hint2: '`git reset --hard HEAD~1`.',
      learned:
        '`git reset --hard commit` vraća granu, staging area i fajlove na taj commit.\nNecommit-ovane izmene u praćenim fajlovima se gube zauvek.\nNepraćene fajlove `reset --hard` ne briše.\nAko su commit-ovi već podeljeni sa drugima, umesto reset-a koristi revert.',
      real: 'Na računaru isto. Pre `--hard` je dobro pogledati `git status`, da znaš šta ćeš izgubiti.',
      realCode:
        '$ git reset --hard HEAD~1\nHEAD is now at 0f94510 Prva verzija sajta\n$ git status\nOn branch main\nnothing to commit, working tree clean',
    },
    rebase: {
      title: 'Prava linija',
      summary: 'git rebase',
      story:
        'Galerija slika je gotova na svojoj grani, ali je u međuvremenu na main stiglo radno vreme. Vesna voli urednu istoriju: bez merge commit-a, jedna prava linija.',
      concept:
        '`git rebase main` uzima commit-ove tvoje grane i ponovo ih primenjuje na vrh grane main, kao da je rad počeo od najnovijeg stanja. Commit-ovi dobijaju nove hash-eve, a stari ostaju sivi na mapi. Posle toga je merge u main običan fast-forward.',
      analogy:
        'Kao kad liniju koja se odvajala sa stare stanice premestiš da kreće sa poslednje: putanja je ista, polazište novo.',
      task: 'Stojiš na grani galerija. Prebaci je na vrh grane main sa `git rebase main`, pa pređi na main i spoji u nju galeriju (biće fast-forward).',
      hint1:
        'Rebase se radi sa grane koju premeštaš, a navodi se grana na koju ide. Posle toga main samo treba da se pomeri napred.',
      hint2: '`git rebase main`, pa `git switch main` i `git merge galerija`.',
      learned:
        '`git rebase grana` ponovo primenjuje tvoje commit-ove na vrh druge grane.\nIstorija postaje prava linija, a commit-ovi dobijaju nove hash-eve.\nRebase menja istoriju: ne radi ga na granama koje drugi već koriste.\nRebase i merge daju iste fajlove; razlikuje se samo izgled istorije.',
      real: 'Na računaru isto. Ako rebase naiđe na konflikt, git stane i traži da ga rešiš, pa `git rebase --continue`. To ovde još ne vežbamo.',
      realCode:
        "$ git rebase main\nSuccessfully rebased and updated refs/heads/galerija.\n$ git switch main\nSwitched to branch 'main'\n$ git merge galerija\nUpdating 8e5c4ba..d8b00aa\nFast-forward\n galerija.html | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 galerija.html",
    },
    clone: {
      title: 'Kopija sa Depoa',
      summary: 'git clone',
      story:
        'Kolega je postavio sajt pekare na Depo, da ceo tim radi na istom projektu. Na tvom računaru projekta još nema: folder /home/ti je prazan.',
      concept:
        'Depo je server koji čuva zajednički repozitorijum; u stvarnom svetu to je GitHub. `git clone adresa` preuzima ceo repozitorijum sa servera: sve commit-ove, grane i fajlove. Kopija pamti odakle je došla pod imenom origin, a grane sa servera vidiš kao `origin/main`: to je poslednje što tvoj računar zna o grani main na Depou.',
      analogy:
        'Kao kad u depou prepišeš ceo red vožnje: dobiješ sve linije i stanice, a na kopiji piše iz kog je depoa.',
      task: 'Preuzmi projekat sa Depoa: `git clone https://depo.komitaj/kifla/pekara.git`. Adresu vidiš i u tabu Depo, na dugmetu Proširi.',
      hint1:
        'Za repozitorijum sa servera ne treba git init: jedna komanda pravi folder i donosi celu istoriju.',
      hint2: '`git clone` i adresa repozitorijuma. Tab dopunjava adresu.',
      learned:
        '`git clone adresa` preuzima ceo repozitorijum: commit-ove, grane i fajlove.\nServer se u kopiji zove origin.\n`origin/main` pokazuje gde je main na serveru bio kad je tvoj računar poslednji put pitao.\nKlonira se jednom; posle toga služe fetch, pull i push.',
      real: 'Na računaru adresa je sa pravog GitHub-a, npr. https://github.com/vesna/pekara.git, a git ispisuje i redove o preuzimanju (remote: Enumerating objects...). Posle clone-a uđi u folder sa `cd pekara`; u igri se to dešava samo.',
      realCode:
        "$ git clone https://github.com/vesna/pekara.git\nCloning into 'pekara'...\n$ cd pekara\n$ git log --oneline\ncf678a6 (HEAD -> main, origin/main, origin/HEAD) Cene\n37ba2a9 Prva verzija sajta",
    },
    push: {
      title: 'Pošalji na Depo',
      summary: 'git push',
      story:
        'Burek stiže na cenovnik. Commit sa tom izmenom biće samo na tvom računaru: kolega i sajt ga ne vide dok ga ne pošalješ na Depo.',
      concept:
        'Commit je lokalan: živi samo u tvom repozitorijumu. `git push` šalje tvoje nove commit-ove na server i tamo pomera granu. Posle push-a se pomera i `origin/main`, jer tvoj računar sada zna da je main na Depou tamo gde i tvoj. `git status` kaže koliko je commit-ova tvoja grana ispred servera (ahead).',
      analogy:
        'Kao kad novu stanicu ucrtaš u svoju kopiju mape, pa je odneseš u depo da je ucrtaju i na glavnu mapu.',
      task: 'Dodaj red `burek 250` na kraj fajla cene.txt, snimi ga u commit i pošalji na Depo sa `git push`. Posle push-a pogledaj tab Depo.',
      hint1:
        'Prvo commit kao i do sada: add, pa commit. `git status` posle commit-a kaže da je grana ispred origin/main.',
      hint2:
        '`echo "burek 250" >> cene.txt`, `git add cene.txt`, `git commit -m "Burek na cenovniku"`, pa `git push`.',
      learned:
        'Commit je samo na tvom računaru dok ga ne pošalješ.\n`git push` šalje commit-ove na server i tamo pomera granu.\nGrana dobijena sa clone već zna kuda ide, pa je dovoljno `git push` bez ičega.\n`git status` pokazuje koliko je grana ispred (ahead) ili iza (behind) servera.',
      real: 'Na računaru GitHub prvi put traži prijavu (u pregledaču ili tokenom). Git ispisuje i redove o slanju (Enumerating objects..., Writing objects...).',
      realCode:
        '$ git status\nOn branch main\nYour branch is ahead of \'origin/main\' by 1 commit.\n  (use "git push" to publish your local commits)\n\nnothing to commit, working tree clean\n$ git push\nTo https://github.com/vesna/pekara.git\n   cf678a6..17bf2db  main -> main',
    },
    fetch: {
      title: 'Šta ima novo na Depou',
      summary: 'git fetch',
      story:
        'Kolega je jutros dodao radno vreme i poslao ga na Depo. Tvoj računar to još ne zna: `git status` i dalje kaže da je sve u redu.',
      concept:
        'Git ne pita server sam od sebe. `origin/main` je samo sećanje na to gde je main na Depou bio pri poslednjem razgovoru. `git fetch` preuzima nove commit-ove sa servera i pomera `origin/main`, ali tvoju granu main i fajlove ne dira. Šta je stiglo vidiš sa `git status` ili `git log origin/main`, a spajaš sa `git merge origin/main`.',
      analogy:
        'Kao kad pozoveš depo i zapišeš izmene reda vožnje sa strane: svoju mapu menjaš tek kad odlučiš.',
      task: 'Preuzmi novosti sa `git fetch` i pogledaj `git status`. Zatim spoji kolegin commit u svoju granu main sa `git merge origin/main`.',
      hint1:
        'Posle fetch-a je `origin/main` ispred tvoje grane main. Merge sa njim je fast-forward.',
      hint2: '`git fetch`, `git status`, pa `git merge origin/main`.',
      learned:
        '`git status` ne pita server: zna samo ono što je donela poslednja veza sa njim.\n`git fetch` donosi nove commit-ove i pomera `origin/main`, ali ne dira tvoje grane i fajlove.\nPosle fetch-a pregledaš šta je stiglo, pa spajaš sa `git merge origin/main`.',
      real: 'Na računaru isto. Fetch je bezbedan u svakom trenutku: ništa tvoje ne menja.',
      realCode:
        '$ git fetch\nFrom https://github.com/vesna/pekara\n   24c2950..6a6f197  main       -> origin/main\n$ git status\nOn branch main\nYour branch is behind \'origin/main\' by 1 commit, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n\nnothing to commit, working tree clean\n$ git merge origin/main\nUpdating 24c2950..6a6f197\nFast-forward\n radno-vreme.txt | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 radno-vreme.txt',
    },
    pull: {
      title: 'Fetch i merge odjednom',
      summary: 'git pull',
      story:
        'Kolega je poslao dnevni meni i novu cenu pogače. Ovog puta novosti treba da stignu odmah, jednom komandom.',
      concept:
        '`git pull` je fetch i merge u jednoj komandi: preuzme nove commit-ove sa servera i odmah ih spoji u granu na kojoj si. Kad nemaš svojih novih commit-ova, spajanje je fast-forward: grana se samo pomeri napred.',
      analogy:
        'Kao kad ti depo ne samo javi izmene reda vožnje, nego ih odmah i ucrta u tvoju mapu.',
      task: 'Dovuci kolegine commit-ove u svoju granu main sa `git pull`.',
      hint1: 'Jedna komanda radi i fetch i merge.',
      hint2: '`git pull`.',
      learned:
        '`git pull` je `git fetch` plus merge grane koju tvoja grana prati.\nBez tvojih novih commit-ova to je fast-forward.\nPre početka rada uradi pull, da kreneš od najnovijeg stanja.',
      real: 'Na računaru isto, uz redove o preuzimanju (remote: Enumerating objects...).',
      realCode:
        '$ git pull\nFrom https://github.com/vesna/pekara\n   38a7c35..90e7cef  main       -> origin/main\nUpdating 38a7c35..90e7cef\nFast-forward\n cene.txt | 1 +\n meni.txt | 1 +\n 2 files changed, 2 insertions(+)\n create mode 100644 meni.txt',
    },
    rejected: {
      title: 'Neko je bio brži',
      summary: 'odbijen push, git pull',
      story: 'Pogača ide na cenovnik. Kolega za to vreme radi na dnevnom meniju, na svom računaru.',
      concept:
        'Push prolazi samo ako se grana na serveru pomera napred, bez gubljenja tuđih commit-ova. Ako je neko u međuvremenu poslao svoje commit-ove, git odbija push (rejected) da ih ne bi pregazio. Rešenje je `git pull`, da se kolegin rad spoji sa tvojim, pa ponovo `git push`. Kad su se grane razišle, pull traži da izabereš način: `--no-rebase` pravi merge commit, a `--rebase` premešta tvoj commit na vrh koleginog.',
      analogy:
        'Kao kad doneseš svoju mapu u depo, a tamo su u međuvremenu ucrtali novu stanicu: prvo prepišeš njihovu, pa tek onda dodaš svoju.',
      task: 'Dodaj red `pogača 80` na kraj fajla cene.txt, snimi commit i pošalji ga sa `git push`. Ako Depo odbije, spoji kolegin rad sa `git pull` i pošalji ponovo.',
      hint1:
        'Odbijen push ništa ne kvari. Prvo dovuci kolegin commit, pa pošalji oba. Pull ovde traži izbor: `--no-rebase` ili `--rebase`.',
      hint2: '`git pull --no-rebase` (ili `git pull --rebase`), pa `git push`.',
      learned:
        'Push se odbija kad server ima commit-ove koje ti nemaš ("fetch first": prvo preuzmi).\nTada `git pull`, pa ponovo `git push`.\nKad su se grane razišle, `git pull --no-rebase` pravi merge commit, a `git pull --rebase` premešta tvoje commit-ove na vrh.\nIzbor se pamti jednom zauvek sa `git config pull.rebase false` (merge) ili `true` (rebase).',
      real: 'Na računaru isto. Git for Windows pri instalaciji obično podesi `pull.rebase false`, pa tamo običan `git pull` odmah radi merge. Na drugim sistemima git traži izbor, kao ovde.',
      realCode:
        "$ git push\nTo https://github.com/vesna/pekara.git\n ! [rejected]        main -> main (fetch first)\nerror: failed to push some refs to 'https://github.com/vesna/pekara.git'\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again.\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.\n$ git pull --no-rebase\nFrom https://github.com/vesna/pekara\n   16ebd7a..ec4d606  main       -> origin/main\nMerge made by the 'ort' strategy.\n meni.txt | 1 +\n 1 file changed, 1 insertion(+)\n create mode 100644 meni.txt\n$ git push\nTo https://github.com/vesna/pekara.git\n   ec4d606..952d8f8  main -> main",
    },
    'push-upstream': {
      title: 'Nova grana na Depou',
      summary: 'git push -u',
      story:
        'Vesna želi vikend akciju na sajtu, ali tek kad je kolega pregleda. Akcija ide na posebnu granu, i ta grana treba i na Depo.',
      concept:
        'Grana napravljena na tvom računaru ne postoji na serveru i ne zna kuda ide, pa običan `git push` odbija. `git push -u origin akcija` pravi granu akcija na Depou i pamti vezu (upstream): tvoja grana akcija prati `origin/akcija`. Od tada su dovoljni `git push` i `git pull` bez ičega, a `git status` poredi granu sa serverom.',
      analogy:
        'Kao kad otvoriš novu liniju: prvo je upišeš u depo, a od tada svaki tramvaj na njoj zna u koji depo se vraća.',
      task: 'Napravi granu akcija i u njoj fajl akcija.txt sa tekstom `Dva bureka za 400`. Snimi commit i pošalji granu na Depo tako da je prati: `git push -u origin akcija`.',
      hint1: '`-u` (dugo: `--set-upstream`) šalje granu i pamti da je prati grana na serveru.',
      hint2:
        '`git switch -c akcija`, `echo "Dva bureka za 400" > akcija.txt`, `git add akcija.txt`, `git commit -m "Akcija"`, pa `git push -u origin akcija`.',
      learned:
        'Nova lokalna grana ne postoji na serveru dok je ne pošalješ.\n`git push -u origin grana` šalje granu i podešava praćenje (upstream).\nPosle toga su dovoljni `git push` i `git pull`.\n`git branch -vv` pokazuje koju granu na serveru prati koja tvoja.',
      real: 'Na računaru isto. Bez `-u` git ispiše tačnu komandu za to: `git push --set-upstream origin akcija`.',
      realCode:
        "$ git push\nfatal: The current branch akcija has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin akcija\n\n...\n$ git push -u origin akcija\nTo https://github.com/vesna/pekara.git\n * [new branch]      akcija -> akcija\nbranch 'akcija' set up to track 'origin/akcija'.",
    },
    'pull-request': {
      title: 'Molba za spajanje',
      summary: 'pull request, pregled, Merge',
      story:
        'Akcija je spremna na grani akcija, i grana je već na Depou. Vesna je podesila Depo tako da u main ništa ne ulazi bez pregleda: neko iz tima mora da pogleda i odobri.',
      concept:
        'Pull request (kraće PR) je molba na Depou: „spojite moju granu u main“. Na njemu tim vidi commit-ove, piše komentare i daje pregled (review): odobrava (approve) ili traži izmene. Dok PR čeka, grana može da raste: svaki novi push se odmah vidi u PR-u. Kad je odobren, dugme Merge na Depou pravi merge commit u main. Na tvom računaru se main pomera tek posle `git pull`.',
      analogy:
        'Kao predlog nove linije: nacrt ide komisiji, komisija traži doradu, ti je doradiš, i tek kad komisija potpiše, linija ulazi u red vožnje.',
      task: 'Na Depou (Proširi, pa Pull request-ovi) otvori pull request iz grane akcija u main. Uradi ono što kolega traži u pregledu i pošalji push. Kad stigne odobrenje, spoji PR dugmetom Merge. Na kraju pređi na main i dovuci spajanje sa `git pull`.',
      hint1:
        'Pull request se pravi na sajtu, ne u terminalu. Izmene posle pregleda idu na istu granu akcija: commit i push, a PR se sam ažurira.',
      hint2:
        'Novi pull request iz akcija u main. Kolega traži red `Važi do nedelje` u akcija.txt: `echo "Važi do nedelje" >> akcija.txt`, `git commit -am "Rok akcije"`, `git push`. Posle odobrenja Merge, pa `git switch main` i `git pull`.',
      review1: 'Lepo! Samo dopiši do kada akcija važi: red „Važi do nedelje“ u akcija.txt.',
      review2: 'Sad je sve tu. Odobravam.',
      learned:
        'Pull request je molba da se grana spoji, uz pregled i komentare.\nPregled (review) odobrava ili traži izmene; izmene se šalju običnim push-om na istu granu.\nDugme Merge na Depou pravi merge commit u main.\nTvoj main se pomera tek posle `git pull`.',
      real: 'Na GitHub-u isto: dugme „Compare & pull request“, kartica „Files changed“ za pregled i zeleno dugme „Merge pull request“. Git na računaru za pull request ne zna; on vidi samo grane, push i pull.',
      realCode:
        "$ git commit -am \"Rok akcije\"\n[akcija e61e6cf] Rok akcije\n 1 file changed, 1 insertion(+)\n$ git push\nTo https://github.com/vesna/pekara.git\n   82c7fbe..e61e6cf  akcija -> akcija\n$ git switch main\nSwitched to branch 'main'\nYour branch is up to date with 'origin/main'.\n$ git pull\nFrom https://github.com/vesna/pekara\n   1d2b837..445f08c  main       -> origin/main\nUpdating 1d2b837..445f08c\nFast-forward\n akcija.txt | 2 ++\n 1 file changed, 2 insertions(+)\n create mode 100644 akcija.txt",
    },
    'pr-conflict': {
      title: 'Konflikt u pull request-u',
      summary: 'pull request sa konfliktom',
      story:
        'Tvoj pull request podiže cenu kifle na 70. U međuvremenu je kolega na main postavio 65, pa Depo javlja konflikt i dugme Merge ne radi.',
      concept:
        'Depo ne može sam da reši konflikt, jer ne zna koja cena je tačna. Konflikt se rešava na tvom računaru, na grani pull request-a: preuzmi novi main (`git fetch`), spoji ga u svoju granu (`git merge origin/main`), reši konflikt kao i do sada i pošalji granu (`git push`). PR se ažurira i dugme Merge proradi.',
      analogy:
        'Kao kad u depo stignu dva nacrta iste stanice: ne ucrtava se nijedan dok ih autor ne uskladi u jedan.',
      task: 'Otvori pull request na Depou i pogledaj zašto Merge ne radi. Zatim na grani cene spoji najnoviji main, reši konflikt u cene.txt (cena ostaje 70), napravi commit i push, pa spoji PR dugmetom Merge.',
      hint1:
        'Konflikt se rešava na grani iz pull request-a: na nju treba spojiti najnoviji main sa Depoa.',
      hint2:
        '`git fetch`, `git merge origin/main`, izmeni cene.txt (ostavi `kifla 70`, bez markera), `git add cene.txt`, `git commit -m "Spojen main"`, `git push`, pa Merge na Depou.',
      learned:
        'Kad pull request ima konflikt, Depo ne može da ga spoji.\nKonflikt se rešava lokalno: spoji najnoviji main u svoju granu, reši konflikt, pa push.\nPull request prati granu, pa se posle push-a sam ažurira.',
      real: 'Na GitHub-u piše „This branch has conflicts that must be resolved“. Za lake konflikte postoji i dugme „Resolve conflicts“ u pregledaču, ali postupak na računaru radi uvek.',
      realCode:
        '$ git fetch\nFrom https://github.com/vesna/pekara\n   445f08c..a34fec1  main       -> origin/main\n$ git merge origin/main\nAuto-merging cene.txt\nCONFLICT (content): Merge conflict in cene.txt\nAutomatic merge failed; fix conflicts and then commit the result.\n$ git add cene.txt\n$ git commit -m "Spojen main, kifla 70"\n[cene 0237aa3] Spojen main, kifla 70\n$ git push\nTo https://github.com/vesna/pekara.git\n   4f83e5c..0237aa3  cene -> cene',
    },
    fork: {
      title: 'Tuđi repozitorijum',
      summary: 'fork, git remote add',
      story:
        'Kolega ima i svoj sajt sa receptima na Depou. Recept za pogaču je spreman na tvojoj grani pogaca, ali repozitorijum pripada kolegi: možeš da ga kloniraš, ali ne i da u njega pišeš.',
      concept:
        'Fork je tvoja kopija tuđeg repozitorijuma na Depou, i u nju smeš da šalješ push. Na računaru je dodaješ kao novu vezu: `git remote add moj adresa`, a origin i dalje pokazuje na original. Granu pošalješ u svoj fork, pa otvoriš pull request iz fork-a u original. Vlasnik odlučuje da li će ga spojiti.',
      analogy:
        'Kao kad ne smeš da crtaš po tuđoj mapi: napraviš svoju kopiju, ucrtaš predlog i pošalješ ga vlasniku.',
      task: 'Probaj `git push -u origin pogaca` i pogledaj šta Depo kaže. Zatim na Depou (Proširi) napravi Fork, dodaj ga kao remote `moj` (adresa: https://depo.komitaj/ti/recepti.git), pošalji granu sa `git push -u moj pogaca` i otvori pull request iz ti:pogaca u main koleginog repozitorijuma.',
      hint1:
        'Fork je dugme na Depou. Posle toga tvoj računar treba da zna adresu fork-a: to je nova veza (remote) pored origin.',
      hint2:
        'Fork na Depou, `git remote add moj https://depo.komitaj/ti/recepti.git`, `git push -u moj pogaca`, pa Novi pull request iz `ti:pogaca` u `main`.',
      review: 'Hvala na receptu! Spajam.',
      learned:
        'Na tuđi repozitorijum ne možeš da pošalješ push (Permission denied, greška 403).\nFork je tvoja kopija na serveru, i u nju smeš da pišeš.\n`git remote add ime adresa` dodaje novu vezu pored origin.\nPull request iz fork-a ide u original, a spaja ga vlasnik.',
      real: 'Na GitHub-u isto: dugme Fork gore desno, pa „Contribute“ i „Open pull request“. Adresa fork-a ima tvoje korisničko ime umesto vlasnikovog.',
      realCode:
        "$ git push -u origin pogaca\nremote: Permission to kolega/recepti.git denied to ti.\nfatal: unable to access 'https://github.com/kolega/recepti.git/': The requested URL returned error: 403\n$ git remote add moj https://github.com/ti/recepti.git\n$ git push -u moj pogaca\nTo https://github.com/ti/recepti.git\n * [new branch]      pogaca -> pogaca\nbranch 'pogaca' set up to track 'moj/pogaca'.",
    },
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
    commitEmptyMessage: 'Poruka commit-a ne sme biti prazna. Napiši kratko šta je promenjeno.',
    commitNeedsMessage:
      'Napiši poruku uz commit: git commit -m "Šta je promenjeno". Pravi git bi ovde otvorio editor.',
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
    switched: 'Sada si na grani {branch}. Fajlovi u folderu sada izgledaju kao na toj grani.',
    switchedNew: 'Napravljena je grana {branch} i odmah si na njoj.',
    alreadyOnBranch: 'Već si na grani {branch}.',
    switchInvalidRef: 'Grana {ref} ne postoji. Novu granu pravi git switch -c {ref}.',
    switchLocalChanges:
      'Imaš nesačuvane izmene u fajlovima ({files}) koje bi prelazak pregazio. Prvo ih commit-uj.',
    switchUntrackedOverwritten:
      'Nepraćeni fajl ({files}) bi bio pregažen. Obriši ga, preimenuj ili ga dodaj i commit-uj.',
    checkoutNoMatch: 'Ne postoji ni grana ni commit ni fajl {ref}.',
    unknownCommand: 'Komanda {command} ne postoji u ovoj igri. Otkucaj help za spisak.',
    unknownCommandSuggest: 'Komanda {command} ne postoji. Možda je trebalo {suggestion}?',
    shellNoFolders:
      'U igri radiš u jednom folderu (pekara), bez podfoldera, pa {command} ovde ne treba.',
    shellNoEditor: 'Fajl menjaš klikom na njega u listi fajlova, ili komandom echo "tekst" > fajl.',
    unknownGitCommand: 'Git ne zna komandu {command}. Možda je trebalo git {suggestion}?',
    unknownGitCommandNoSuggest:
      'Git ne zna komandu {command}. Spisak komandi koje igra zna daje help.',
    commitUnquoted:
      'Poruka sa razmacima mora biti pod navodnicima: git commit -m "{message}". Bez njih git misli da su ostale reči imena fajlova.',
    mergeNeedsBranch: 'Reci koju granu spajaš: git merge ime-grane. Spisak grana daje git branch.',
    unsupported:
      'Komanda {command} još nije deo igre. Pravi git je ima, ali je ovde nećemo vežbati.',
    shellNoSuchFile: 'Fajl {file} ne postoji. Proveri ime sa ls.',
    shellInvalidName: 'Ime fajla {file} nije dozvoljeno. U igri nema foldera, samo obični fajlovi.',
    parseError: 'Komanda nije potpuna. Proveri da li su navodnici zatvoreni.',
    help: 'Git: init, add, status, commit, log, branch, switch, checkout, diff, merge, revert, reset, rebase, rm, clone, remote, fetch, push, pull, config. Fajlovi: touch, echo "tekst" > fajl, cat, ls, rm, clear. Tab dopunjava komande, grane i fajlove. Objašnjenja i primere svake komande daje knjiga u gornjoj traci.',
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
    cloneDone:
      'Projekat je kloniran sa {url} u folder {dir}: stigla je cela istorija, a grana {branch} prati origin/{branch}. Udaljeni repozitorijum se sada zove origin.',
    cloneEmpty:
      'Kloniran je prazan repozitorijum u folder {dir}. Grana {branch} već prati origin/{branch}, pa prvi git push ne traži -u.',
    cloneNoRepo: 'Na Depou ne postoji repozitorijum {url}. Proveri adresu.',
    cloneDestExists: 'Ovde već postoji {dir}, pa git ne želi da ga pregazi.',
    cloneInsideRepo: 'Već si u repozitorijumu. U igri se klonira iz praznog foldera, van projekta.',
    cloneNeedsUrl: 'Reci šta kloniraš: git clone adresa-repozitorijuma.',
    remoteList:
      'Ovo su udaljeni repozitorijumi (remote) koje ovaj projekat poznaje. Sa -v se vide i adrese.',
    remoteAdded:
      'Dodat je remote {remote} sa adresom {url}. Ništa još nije poslato ni preuzeto: to rade git push i git fetch.',
    remoteExists: 'Remote {remote} već postoji. Adrese vidiš sa git remote -v.',
    remoteRemoved:
      'Remote {remote} je uklonjen, zajedno sa njegovim {remote}/* granama. Na samom Depou se ništa nije promenilo.',
    remoteNotFound: 'Ne postoji remote {remote}. Spisak daje git remote.',
    remoteNoRepo:
      'Git ne može da nađe repozitorijum {remote}. Proveri ime remote-a (git remote -v) i adresu.',
    noRemote: 'Ovaj projekat nema nijedan remote. Dodaj ga sa git remote add origin adresa.',
    fetchDone:
      'Preuzete su novosti sa {remote}. Promenile su se samo {remote}/* grane; tvoje grane i fajlovi su netaknuti.',
    fetchUpToDate: 'Na {remote} nema ničeg novog. Tvoje {remote}/* grane su već ažurne.',
    pushDone:
      'Commit-ovi su poslati na {remote}: grana {branch} na Depou sada pokazuje isto što i tvoja.',
    pushUpToDate: 'Depo već ima sve što i ti. Nema šta da se pošalje.',
    pushDenied:
      'Depo odbija push: repozitorijum pripada korisniku {owner}, a ti nemaš pravo da u njega pišeš. Napravi svoju kopiju (Fork na Depou) i pošalji tamo.',
    pushRejectedFetchFirst:
      'Push je odbijen: na Depou je grana {branch} dobila commit-ove koje ti nemaš (verovatno od kolege). Prvo ih preuzmi sa git pull, pa ponovo git push.',
    pushRejectedNonFastForward:
      'Push je odbijen: tvoja grana {branch} i ona na Depou su se razišle. Spoji ih sa git pull, pa ponovo git push.',
    pushNoUpstream:
      'Grana {branch} još ne prati nijednu granu na Depou. Prvi put je pošalji sa git push -u {remote} {branch}; posle je dovoljno git push.',
    pushNoSuchRef: 'Ne postoji lokalna grana {ref} koju bi git poslao.',
    pushDeleted:
      'Grana {branch} je obrisana sa Depoa. Tvoja lokalna grana (ako je imaš) i dalje postoji.',
    pushDeleteMissing: 'Na Depou nema grane {branch}, pa nema šta da se obriše.',
    pushDetached:
      'HEAD nije na grani, pa git ne zna koju granu da pošalje. Pređi na granu ili napravi novu.',
    pushUpstreamMismatch:
      'Grana {branch} prati granu drugog imena ({upstream}). Za takav push navedi ime: git push origin HEAD:ime.',
    pullFastForward:
      'Preuzeti su novi commit-ovi sa {remote}/{branch} i tvoja grana je pomerena napred (fast-forward). Fajlovi su ažurirani.',
    pullMerged:
      'Pull je preuzeo commit-ove sa {remote}/{branch} i spojio ih sa tvojim u novi merge commit. Sada možeš git push.',
    pullConflict:
      'Pull je preuzeo commit-ove, ali ista mesta u {files} menjate i ti i kolega. Reši konflikt, pa git add i git commit.',
    pullRebased:
      'Pull je preuzeo commit-ove sa {remote}/{branch}, a tvoji commit-ovi su ponovo primenjeni povrh njih. Istorija je prava linija.',
    pullUpToDate: 'Na {remote}/{branch} nema ničeg što već nemaš.',
    pullDivergent:
      'I ti i Depo imate nove commit-ove. Git traži da izabereš način spajanja: git pull --no-rebase (merge commit) ili git pull --rebase (prava linija).',
    pullNotFastForward:
      'Grane su se razišle, pa fast-forward nije moguć. Probaj git pull --no-rebase ili git pull --rebase.',
    pullNoUpstream:
      'Git ne zna sa koje grane da povuče. Navedi je (git pull origin {branch}) ili je podesi sa git push -u.',
    pullRebaseDirty:
      'Imaš necommit-ovane izmene. Pull sa rebase-om traži čist folder: prvo commit-uj.',
    pullNoRemoteRef: 'Na Depou nema grane {branch}.',
    pullUnmerged: 'Prethodni merge još nije završen. Reši konflikt i commit-uj pre novog pull-a.',
    trackingSetUp:
      'Grana {branch} sada prati {upstream}: git status pokazuje koliko je ispred ili iza, a git pull i git push znaju kuda.',
    upstreamUnset: 'Grana {branch} više ne prati nijednu udaljenu granu.',
    configSet: 'Podešavanje {key} je sada {value}.',
    configValue: 'Podešavanje {key} ima vrednost {value}.',
    configUnset: 'Podešavanje {key} je uklonjeno.',
    configUnsupported:
      'Igra pamti samo pull.rebase i pull.ff. Pravi git ima mnogo više podešavanja ({key} je jedno od njih).',
  },
} as const
