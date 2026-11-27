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
  home: {
    lead: 'Kucaš prave git komande, a mapa ti pokazuje šta se dešava u repozitorijumu. Bez instalacije i bez naloga.',
    story:
      'Priča: Vesna, vlasnica pekare „Kifla“, želi sajt za svoju radnju. Posao je tvoj, a Git će pamtiti svaki korak.',
    start: 'Počni od prvog nivoa',
    continue: 'Nastavi: {title}',
    replay: 'Igraj ispočetka',
    allLevels: 'Svi nivoi',
    progress: 'Rešeno {done} od {total} nivoa',
  },
  select: {
    title: 'Nivoi',
    lead: 'Preporučeni redosled je odozgo nadole, ali možeš da otvoriš bilo koji nivo.',
    number: 'Nivo {n}',
    unsolved: 'Nije rešen',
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
    goalNoRepo: 'Na kraju: repozitorijum bez commit-ova, na grani main.',
    close: 'Zatvori',
    hint: 'Savet',
    hintNext: 'Sledeći savet',
    hintStep: 'Savet {n} od 3',
    hintCap2: 'Ovaj savet spušta maksimum na 2 zvezdice.',
    hintCap1: 'Ovaj savet otkriva rešenje i spušta maksimum na 1 zvezdicu.',
    hintSolution: 'Otkucaj redom (poruke commit-ova možeš da promeniš):',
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
    lastLevel: 'To su svi nivoi za sada. Novi stižu uskoro: konflikti, revert, reset i rebase.',
    notFound: 'Taj nivo ne postoji.',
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
