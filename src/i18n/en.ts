// English dictionary. It must match the shape of the Serbian one (./sr.ts),
// which stays the source of truth for keys. The game world keeps its Serbian
// names (the "Kifla" bakery, cene.txt, the commit messages in level setups),
// and real git output is shared with sr.ts, since it is English already.
import type { Dictionary } from './index'
import { sr } from './sr'

const real = (id: keyof typeof sr.levels) => sr.levels[id].realCode

export const en: Dictionary = {
  app: {
    name: 'Komitaj',
    tagline: 'Learn Git from zero, by playing.',
  },
  nav: {
    levels: 'Levels',
    play: 'Play',
    sandbox: 'Sandbox',
  },
  settings: {
    open: 'Settings',
    title: 'Settings',
    close: 'Close',
    theme: 'Theme',
    themeSystem: 'Like the system',
    themeLight: 'Light',
    themeDark: 'Dark',
    layout: 'Commit map',
    graphLeft: 'Left',
    graphRight: 'Right',
    layoutHelp: 'On narrower screens the map is always above the terminal.',
    sound: 'Sound effects',
    soundHelp: 'Short tones for a commit, a merge, a conflict and a solved level.',
    progress: 'Progress',
    progressNone: 'No levels solved yet.',
    language: 'Language',
    languageHelp: 'Changes all the texts at once; the game keeps where you are.',
    languageSr: 'Srpski',
    languageEn: 'English',
  },
  ref: {
    open: 'Commands',
    openLabel: 'Command reference',
    title: 'Commands',
    lead: 'Every command in the game in one place: what it does, how it is typed, and an example with the output real git gives.',
    search: 'Find a command',
    searchPlaceholder: 'e.g. merge or undo',
    none: 'No command matches the search.',
    close: 'Close',
    termsTitle: 'How to name a commit',
    terms:
      "`HEAD`: the commit you are on right now.\n`HEAD~1`: the commit before it, `HEAD~2`: two before, and so on.\n`0f94510`: a hash, the commit's code; the first 7 characters are enough.\n`main`, `jelovnik`: a branch name means the last commit of that branch.",
    forms: 'Forms',
    example: 'Example',
    warn: 'Careful',
    learnIn: 'Level {n}: {title}',
    tryIt: 'Try it in the sandbox',
    groups: {
      start: 'Getting started',
      save: 'Saving',
      branches: 'Branches',
      merge: 'Merging',
      undo: 'Undoing',
      history: 'Rewriting history',
      remote: 'Working with the Depo (GitHub)',
      shell: 'Files in the terminal',
    },
    entries: {
      init: {
        what: 'Creates a new repository in the current folder: from then on Git tracks every change in it. Done once, at the start of a project.',
        forms: '`git init`: creates a repository with a first branch called main.',
        warn: '',
      },
      status: {
        what: 'Shows the state of the files: what is ready to commit, what is modified, and what Git does not track yet. The most useful command whenever it is not clear what is going on.',
        forms:
          '`git status`: the long form, with advice.\n`git status -s`: short, one line per file (A added, M modified, ?? untracked).',
        warn: '',
      },
      add: {
        what: 'Puts changes into the staging area, that is, picks what goes into the next commit.',
        forms:
          '`git add file`: one file (several names at once work too).\n`git add .`: every change in the folder.',
        warn: '',
      },
      commit: {
        what: 'Takes a snapshot of everything in the staging area, with a message that says what changed. The branch you are on moves to the new commit.',
        forms:
          '`git commit -m "message"`: a commit with a message; a message with spaces needs quotes.\n`git commit -am "message"`: first adds every modified tracked file, then commits.',
        warn: '',
      },
      log: {
        what: 'Prints the history of commits, newest first.',
        forms:
          '`git log`: the full description of each commit.\n`git log --oneline`: one line per commit.',
        warn: '',
      },
      diff: {
        what: 'Shows exactly what changed in the files, line by line: `-` is a removed line, `+` an added one.',
        forms: '`git diff`: changes that are not in the staging area yet.',
        warn: '',
      },
      rm: {
        what: 'Deletes a file from the folder and puts that change into the staging area right away.',
        forms: '`git rm file`: deletes the file; the next commit records the deletion.',
        warn: '',
      },
      branch: {
        what: 'A branch is a name that points at one commit. This command creates, lists and deletes branches, but does not switch to them.',
        forms:
          '`git branch`: the list of branches; the star marks the current one.\n`git branch name`: a new branch at the current commit.\n`git branch -d name`: deletes a branch (only if it is merged); `-D` deletes it anyway.',
        warn: '',
      },
      switch: {
        what: 'Moves to another branch: the files in the folder become what they are on that branch.',
        forms:
          '`git switch name`: go to a branch.\n`git switch -c name`: create a branch and go to it at once.\n`git switch --detach commit`: go to an old commit (detached HEAD).',
        warn: '',
      },
      checkout: {
        what: 'An older command that does several things: moves to a branch, or takes HEAD to an old commit (detached HEAD).',
        forms:
          '`git checkout name`: the same as git switch name.\n`git checkout -b name`: the same as git switch -c name.\n`git checkout commit`: detached HEAD at that commit.',
        warn: 'Commits made in detached HEAD have no branch. Keep them with `git switch -c name` before you go to another branch.',
      },
      merge: {
        what: 'Merges another branch into the branch you are on. If the current branch has not moved on, it is a fast-forward; otherwise a merge commit with two parents is made.',
        forms:
          '`git merge name`: merges branch name into the current one.\n`git merge --abort`: stops a merge with a conflict and puts everything back as it was.',
        warn: '',
      },
      conflict: {
        what: 'When both branches change the same lines, Git stops in the middle of the merge and writes both versions into the file between markers. You solve it by hand: edit the file, delete the markers, then `git add` and `git commit`.',
        forms:
          '`<<<<<<< HEAD`: the start of the version from your branch.\n`=======`: the border between the two versions.\n`>>>>>>> branch`: the end of the version from the other branch.',
        warn: 'Do not commit a file that still has markers in it: Git allows it, but the file is broken then.',
      },
      revert: {
        what: 'Makes a new commit that undoes the changes of an old one. The history stays untouched, so it is safe on branches that others share too.',
        forms:
          '`git revert commit`: undoes the changes of that commit, e.g. `git revert HEAD` for the last one.',
        warn: '',
      },
      reset: {
        what: 'Takes a branch back to an older commit. The option decides what happens to the changes from the commits that are skipped.',
        forms:
          '`git reset --soft commit`: the changes stay in the staging area (handy for joining commits).\n`git reset commit`: the same as `--mixed`; the changes stay in the files, outside the staging area.\n`git reset --hard commit`: also restores the files; uncommitted changes are lost.\n`git reset file`: takes a file out of the staging area; the change in the file stays.',
        warn: '`--hard` deletes uncommitted work for good. Reset rewrites history, so use it only for commits nobody else has yet.',
      },
      rebase: {
        what: 'Replays the commits of the current branch on top of another branch, so the history becomes a straight line. The commits get new hashes.',
        forms: '`git rebase branch`: moves the current branch onto the tip of branch.',
        warn: 'Rebase rewrites history: do not do it on branches others already use.',
      },
      clone: {
        what: 'Downloads a whole repository from a server (the Depo; GitHub in the real world): every commit, branch and file. In the copy the server is called origin, and you see its branches as `origin/main`.',
        forms:
          '`git clone address`: creates a folder named after the project and downloads the repository into it.\n`git clone address folder`: the same, into a folder with another name.',
        warn: '',
      },
      push: {
        what: 'Sends your new commits to the server and moves the branch there. Commits that are not pushed exist only on your computer.',
        forms:
          '`git push`: sends the current branch to the branch it tracks.\n`git push -u origin branch`: sends a new branch and makes it track that branch (upstream); after that `git push` is enough.',
        warn: 'If the server has commits you do not have, the push is rejected. Then first `git pull`, then `git push` again.',
      },
      fetch: {
        what: 'Downloads new commits from the server and moves the `origin/*` branches. It does not touch your branches or files, so it is safe at any time.',
        forms:
          '`git fetch`: downloads what is new on origin.\n`git merge origin/main`: after a fetch, merges what came into the current branch.',
        warn: '',
      },
      pull: {
        what: 'Fetch and merge in one command: downloads what is new on the server and merges it into the current branch.',
        forms:
          '`git pull`: downloads and merges the branch the current branch tracks.\n`git pull --no-rebase`: when the branches have diverged, joins them with a merge commit.\n`git pull --rebase`: when the branches have diverged, moves your commits on top of the downloaded ones.',
        warn: 'When both you and the server have new commits, git asks you to choose `--no-rebase` or `--rebase` (or `git config pull.rebase false` / `true`).',
      },
      remote: {
        what: 'Manages the connections to servers. After a clone the connection is called origin and is set up already.',
        forms:
          '`git remote -v`: the list of connections with their addresses.\n`git remote add origin address`: adds a connection to a repository made with git init.\n`git branch -vv`: which branch on the server each of yours tracks.',
        warn: '',
      },
      files: {
        what: 'Plain terminal commands for making and reading files. They do not count as moves. You can also edit a file by clicking it in the list of files.',
        forms:
          '`touch file`: creates an empty file.\n`echo "text" > file`: writes text (replaces the old content).\n`echo "text" >> file`: adds a line at the end.\n`cat file`: prints the content.\n`ls`: the list of files.\n`rm file`: deletes a file.\n`clear`: clears the terminal, `help`: the list of commands.',
        warn: '',
      },
    },
  },
  phone: {
    notice:
      'Komitaj is best on a computer, with a keyboard and a wide screen. Everything works on a phone, but the map and the terminal are cramped.',
    ok: 'OK',
  },
  sandbox: {
    badge: 'Sandbox',
    title: 'Sandbox',
    subtitle: 'Free practice: no goal, and moves are not counted. Nothing is saved.',
    taskTitle: 'Try anything',
    taskBody:
      'There is no task here. Make commits, branches and merges, cause a conflict or try a reset, and watch what happens on the map.',
    startLabel: 'Start from',
    startEmpty: 'An empty folder',
    startBakery: 'The bakery website',
    startDepo: 'A project on the Depo',
    depoTask:
      'Your teammate Kolega has put the bakery website on the Depo (the Depo tab next to the files). Download it with `git clone {url}`, make a commit and send it with `git push`. Try `git fetch`, `git pull` and `git switch meni` too.',
    startExample: 'An example: {name}',
    exampleTask:
      'The repository is ready for the example from the reference ({name}). Try `{command}`, then go on as you like.',
    reset: 'Start over',
    moves: 'Git commands: {count}',
    open: 'Sandbox',
  },
  graph: {
    label: 'Commit map',
    empty: 'No repository yet. Type git init.',
    emptyClone:
      'No repository yet. Download one from the Depo (git clone) or make a new one (git init).',
    unborn: 'Branch {branch} has no commits yet.',
    youAreHere: 'You are here',
    detached: 'HEAD (detached)',
    ghost: 'Closed line',
    legendStation: 'Commit',
    legendInterchange: 'Merge commit',
    legendGhost: 'Commit off every branch',
    legendRemote: 'Branch on the Depo (as of the last fetch/push)',
    merging: 'Merge in progress',
    mergingHelp:
      'You are merging {theirs} into {ours}. Solve the conflicts, then git add and git commit. Give up with git merge --abort.',
  },
  terminal: {
    label: 'Terminal',
    inputLabel: 'Command',
    placeholder: 'e.g. git status',
    welcome:
      'This is the terminal. Type help for the list of commands. Tab completes a word you started, and ↑ and ↓ bring back earlier commands.',
    kolegaPushed:
      'Meanwhile: Kolega pushes their commits to the Depo ({branches}). Your computer does not know until it asks the Depo.',
    kolegaWorked: 'Meanwhile: Kolega is working on their own computer.',
    kolegaOpened: 'Meanwhile: Kolega opens pull request #{number} on the Depo.',
    kolegaChanges:
      'Kolega reviews pull request #{number} and asks for changes. The comment is on the Depo (Expand).',
    kolegaApproved: 'Kolega reviews pull request #{number} and approves it.',
    kolegaMerged: 'Kolega merges pull request #{number} with the Merge button on the Depo.',
  },
  files: {
    label: 'Files',
    empty: 'The folder is empty. Make a file with touch or echo.',
    untracked: 'untracked',
    modified: 'modified',
    staged: 'staged',
    conflict: 'conflict',
    deleted: 'deleted',
    clean: 'saved',
    edit: 'Edit {file}',
    tabsLabel: 'Files and Depo',
  },
  depo: {
    brand: 'Depo',
    note: 'The Depo is our in-game GitHub: the server where the team keeps its shared repository.',
    noteShort: 'The Depo is our in-game GitHub.',
    expand: 'Expand',
    mapLabel: 'Commit map on the Depo',
    empty:
      'The repository on the Depo is still empty. The first commits arrive with git push -u origin main.',
    branches: 'Branches:',
    latest: 'Latest commit:',
    cloneUrl: 'Address for git clone:',
    default: 'default',
    files: 'Files on branch {branch}',
    history: 'History ({count})',
    repo: 'Repository:',
    openPulls: 'Open pull requests:',
    sections: 'Parts of the Depo',
    code: 'Code',
    pulls: 'Pull requests ({count})',
    fork: 'Fork',
    forkOf: 'A copy (fork) of the repository {url}',
    pullsIn: 'Pull requests in {repo}',
    newPull: 'New pull request',
    allPulls: 'All pull requests',
    noPulls: 'No pull requests yet.',
    fromBranch: 'From branch',
    intoBranch: 'Into branch',
    pullTitle: 'Title',
    newPullHelp:
      'A pull request is a request to the team: “please look at this branch and merge it”. The branch has to be on the Depo first (git push).',
    createPull: 'Create pull request',
    wantsToMerge: '{author} wants to merge {head} into {base}.',
    pullCommits: 'Commits ({count})',
    reviews: 'Reviews',
    merge: 'Merge pull request',
    ownerMerges: 'The owner of the repository ({owner}) merges it.',
    state: {
      open: 'open',
      merged: 'merged',
    },
    verdict: {
      approve: 'approves',
      changes: 'asks for changes',
    },
    status: {
      mergeable: 'No conflicts: {head} can be merged into {base}.',
      conflict:
        'Branch {head} has a conflict with {base}, so the Merge button does not work. Solve it on your computer: merge {base} into your branch, solve the conflict and push.',
      needsReview: 'A review is needed before merging: at least one approval.',
      changesRequested:
        'The review asks for changes. Make them on branch {head} and push; the pull request updates by itself.',
      merged: 'Merged into {base}. Bring it to your computer with git pull.',
    },
    errors: {
      noRepo: 'That repository is not on the Depo.',
      noBranch: 'The branch is not on the Depo. Send it with git push first.',
      nothingToCompare:
        'Nothing to merge: the branch has no commit that is not in the target branch already.',
      alreadyOpen: 'There is an open pull request for this branch already.',
      noPull: 'That pull request does not exist.',
      notOpen: 'The pull request is merged already.',
      conflict: 'There is a conflict: solve it on your computer, then push.',
      needsReview: 'There is no approval yet, or the review asks for changes.',
      notAllowed: 'Only the owner of the repository can merge a pull request.',
      ownRepo: 'This is your repository already; a fork copies someone else’s.',
      forkExists: 'The copy (fork) exists already.',
    },
  },
  editor: {
    label: 'Editing file {file}',
    save: 'Save',
    cancel: 'Cancel',
    hint: 'Ctrl+Enter saves, Esc closes.',
    conflictHelp:
      'This file has a conflict. Keep the lines that should stay and delete all three markers, then save.',
    ours: 'your branch (HEAD)',
    theirs: 'the other branch ({branch})',
    markersLeft: 'Conflict markers left: {count}.',
    markersGone: 'No markers left. Save, then git add {file}.',
  },
  home: {
    lead: 'You type real git commands, and the map shows what happens in the repository. Nothing to install, no account.',
    story:
      'The story: Vesna, who owns the “Kifla” bakery, wants a website for her shop. The work is yours, and Git will remember every step.',
    start: 'Start with the first level',
    continue: 'Continue: {title}',
    replay: 'Play again from the start',
    allLevels: 'All levels',
    sandbox: 'Sandbox: free practice',
    reference: 'Commands: a reference with examples',
    progress: '{done} of {total} levels solved',
  },
  select: {
    title: 'Levels',
    lead: 'The recommended order is top to bottom, but you can open any level.',
    number: 'Level {n}',
    unsolved: 'Not solved',
    stagesDone: 'Stages solved: {done} of {count}',
    resetProgress: 'Reset progress',
    resetConfirm: 'The stars from every level will be deleted.',
    resetYes: 'Reset',
    resetNo: 'Cancel',
    storageOff:
      'This browser does not allow saving, so your progress will be forgotten when you close the page.',
  },
  level: {
    number: 'Level {n}',
    back: 'All levels',
    storyTitle: 'Story',
    conceptTitle: 'What is this',
    analogyTitle: 'Like in real life',
    startMap: 'This is the repository at the start.',
    playMap: 'Your repository',
    start: 'Start',
    taskTitle: 'Task',
    goalTitle: 'Goal',
    goalOpen: 'Enlarge the target map',
    goalDialog: 'This is how it should look at the end',
    goalOnDepo: 'On the Depo, in {repo}:',
    goalNoRepo: 'At the end: a repository without commits, on branch main.',
    close: 'Close',
    hint: 'Hint',
    hintNext: 'Next hint',
    hintStep: 'Hint {n} of 3',
    hintCap2: 'This hint lowers the maximum to 2 stars.',
    hintCap1: 'This hint shows the solution and lowers the maximum to 1 star.',
    hintSolution: 'Do these in order (you can change the commit messages):',
    depoStep: {
      openPull: '[Depo] Expand → Pull requests → New pull request: from {head} into {base}',
      mergePull: '[Depo] Expand → Pull requests → #{number} → Merge pull request',
      fork: '[Depo] Expand → Fork ({repo})',
      review: '[Depo] review of pull request #{number}',
    },
    moves: 'Moves: {count}',
    movesGoal: 'Moves: {count} / {optimal}',
    movesHelp: 'Only successful git commands count. For 3 stars: at most {optimal}.',
    restart: 'Restart the level',
    stars: 'Stars: {count} of 3',
    doneTitle: 'Level solved!',
    doneMoves: 'Git commands: {count}. Shortest solution: {optimal}.',
    learnedTitle: 'In short',
    realTitle: 'On your computer',
    next: 'Next level',
    retry: 'Play again',
    lastLevel:
      'That was the last level. You know Git and working with the Depo now. One thing is left: the final project, a work day at the bakery that uses it all together.',
    toProject: 'Final project',
    notFound: 'That level does not exist.',
    markersCommitted:
      'Conflict markers were left in the files (<<<<<<<, =======, >>>>>>>). Real git would allow it, but the website would be broken. Restart the level and delete the markers before git add.',
  },
  project: {
    badge: 'Project',
    title: 'A work day at the bakery',
    summary: 'every command together',
    card: 'Every line leads here: what the levels taught, together in one work day in a team, in {count} stages.',
    terminus: 'Last stop',
    stripLabel: 'Stages solved: {done} of {count}',
    cta: {
      start: 'Go to the last stop',
      continue: 'Continue from stage {n}',
      again: 'Play again',
    },
    story:
      'The bakery adds something new: cakes to order. The work goes as in a real team: you download the project from the Depo, work on your own branch, open a pull request, and Kolega reviews it. A conflict turns up on the way, and at the end a mistake that has to be undone.',
    how: 'The project has {count} stages. Each has its own task, three hints and a “Why now” line. Progress is saved after every stage, and “Restart” takes back only the stage you are in. Every stage starts from a tidy state of the project, so commit messages from earlier stages may differ a little from what you typed. Stars are given for the whole project.',
    stagesTitle: 'Stages',
    stage: 'Stage {n} of {count}',
    stageShort: 'Stage {n}',
    status: {
      done: 'solved',
      next: 'up next',
      locked: 'waiting',
    },
    start: 'Start from stage {n}',
    open: 'Open stage {n}: {title}',
    why: 'Why now',
    stageDoneTitle: 'Stage solved!',
    stageMoves: 'Git commands: {count} (fewest: {optimal}).',
    nextStage: 'Next stage',
    retryStage: 'Replay the stage',
    allStages: 'All stages',
    doneTitle: 'The work day is done!',
    doneMoves: 'Git commands in total: {count} (fewest: {optimal}).',
    learned:
      'A work day in a team: clone or pull, a branch, commits, push, a pull request, review, Merge, pull.\nA conflict is solved on your own branch, before merging.\nA mistake on a shared branch is undone with revert, not with reset.\nMerged branches are deleted both locally and on the server.',
    real: 'A real work day with GitHub looks like this too. The one bigger difference: there, automatic checks (tests) often run on a pull request before the Merge button turns green.',
    restart: 'Restart the stage',
    stages: {
      jutro: {
        title: 'Morning: get the project',
        task: 'There is no project on your computer yet. Download it from the Depo: `git clone https://depo.komitaj/kifla/pekara.git`.',
        hint1:
          'A project on a server is downloaded with one command, which creates the folder too.',
        hint2: '`git clone` and the address from the Depo (Tab completes it).',
        why: 'Work starts from the newest state on the server; after the clone the whole history is on your computer.',
      },
      grana: {
        title: 'A branch for cakes',
        task: 'Create branch `torte` (cakes) and go to it. On it, make a file torte.txt with the text `Torte po porudžbini` (cakes to order) and save it in a commit.',
        hint1: 'One command creates a branch and moves to it. Then the file, add and commit.',
        hint2:
          '`git switch -c torte`, `echo "Torte po porudžbini" > torte.txt`, `git add torte.txt`, `git commit -m "Torte po porudžbini"`.',
        why: 'New work goes on its own branch: main stays correct, on the website too, until the cakes are ready.',
      },
      cena: {
        title: 'The price of a cake',
        task: 'On branch torte, add the line `torta 1500` at the end of cene.txt (the price list) and save the change in a commit.',
        hint1: 'A file Git already tracks can be added and committed with one command (`-a`).',
        hint2: '`echo "torta 1500" >> cene.txt`, then `git commit -am "Cena torte"`.',
        why: 'Small, separate commits: each says one thing, so it is easy to review and, if needed, to undo.',
      },
      predlog: {
        title: 'To the Depo, for review',
        task: 'Send branch torte to the Depo so that it tracks it (`-u`), then open a pull request on the Depo from torte into main.',
        hint1:
          'A new branch has to reach the server first, with `-u`, so that a plain push is enough later. Pull requests are made on the Depo (Expand, Pull requests).',
        hint2:
          '`git push -u origin torte`, then on the Depo New pull request from torte into main.',
        why: 'Nothing goes into main on the Depo without a review, and a review starts with a pull request.',
        review:
          'Looks good! Add the deadline to torte.txt too: the line “Rok: dva dana” (two days).',
      },
      ispravka: {
        title: 'A fix after review',
        task: 'Kolega asks for a change in the review (the comment is on the Depo). Add the line `Rok: dva dana` (deadline: two days) at the end of torte.txt, commit and push it.',
        hint1:
          'The change goes on the same branch. A pull request follows its branch, so it updates by itself after the push.',
        hint2: '`echo "Rok: dva dana" >> torte.txt`, `git commit -am "Rok za torte"`, `git push`.',
        why: 'A review is a conversation: the fix is just one more commit on the same branch.',
        review: 'Now it is all there. Approved.',
      },
      konflikt: {
        title: 'Kolega changed main',
        task: 'Meanwhile Kolega has added a pie (pita) on main, in the same file and at the same place, so the pull request has a conflict. On branch torte, merge the newest main, solve the conflict so that all three prices stay (kifla, pita, torta) and push the branch.',
        hint1:
          'First get the new main from the Depo, then merge it into your branch. In the conflict, keep both new lines.',
        hint2:
          '`git fetch`, `git merge origin/main`, leave the lines `kifla 60`, `pita 300` and `torta 1500` in cene.txt (no markers), then `git add cene.txt`, `git commit -m "Spojen main"` and `git push`.',
        why: 'A conflict is solved by whoever knows what has to stay, on their own computer and before merging.',
      },
      spajanje: {
        title: 'Merging',
        task: 'The pull request is approved and has no conflicts anymore. Merge it with the Merge button on the Depo.',
        hint1: 'On the Depo: Expand, Pull requests, then pull request #1.',
        hint2: 'Click Merge pull request.',
        why: 'Only after a review and without conflicts does the work go into main, for the whole team.',
      },
      osvezi: {
        title: 'A fresh main',
        task: 'The merge happened on the Depo, and your computer does not know yet. Go to main and bring in the newest state.',
        hint1: 'First to branch main, then one command that downloads and merges.',
        hint2: '`git switch main`, then `git pull`.',
        why: 'After a merge on the server, the local main is refreshed with a pull, so the next job starts from the newest state.',
      },
      greska: {
        title: 'A mistake on the website',
        task: 'Kolega has pushed new prices with a mistake: a kifla (bread roll) costs 600 instead of 60. Get that commit, undo it with a new commit (revert) and push the fix to the Depo.',
        hint1:
          'The mistake is on the Depo already and others have it, so the history is not rewritten: a new commit undoes it.',
        hint2: '`git pull`, `git revert HEAD`, then `git push`.',
        why: 'No reset on a shared branch: revert fixes the mistake without changing history others already have.',
      },
      ciscenje: {
        title: 'Cleaning up branches',
        task: 'Branch torte is merged and not needed anymore. Delete it on your computer and on the Depo.',
        hint1:
          'A local branch is deleted with `git branch -d`, a branch on the server with a push and `--delete`.',
        hint2: '`git branch -d torte`, then `git push origin --delete torte`.',
        why: 'Merged branches are deleted so the list stays clear; their commits stay in main.',
      },
    },
  },
  levels: {
    init: {
      title: 'A folder that remembers',
      summary: 'git init',
      story:
        'Vesna has sent the text for the home page, and the file index.html is already in the folder pekara (bakery). Before going on, you want Git to remember every change.',
      concept:
        'Git is a program that remembers the history of a folder. A folder Git tracks is called a repository (repo for short). Git tracks nothing until you tell it to: `git init` creates a hidden folder .git where the whole history is kept. Your files stay where they are.',
      analogy:
        'Like bringing an empty logbook into the shop: there are no entries yet, but now there is a place to write them.',
      task: 'Turn the folder pekara into a Git repository.',
      hint1:
        'A repository is created once, at the start of a project. The command starts with git.',
      hint2: 'Use the command `git init`.',
      learned:
        '`git init` creates a new repository in the folder you are in.\nFrom then on Git tracks the folder, but there is no snapshot (commit) yet.\nThe first branch is called main.',
      real: 'Open a terminal in the project folder and type the same. If Git says master instead of main, that is just the older default name. This changes it once and for all: git config --global init.defaultBranch main',
      realCode: real('init'),
    },
    add: {
      title: 'What goes into the snapshot',
      summary: 'git add, git status',
      story:
        'There are two files in the folder now: the home page index.html and the price list cene.txt. Vesna wants both in the first snapshot of the website.',
      concept:
        'Before a snapshot, Git wants to know exactly what goes into it. That is what the staging area is for: the place where you line up changes for the next commit. `git add` puts a file into the staging area, and `git status` shows what is ready, what is modified and what Git does not track yet.',
      analogy:
        'Like photographing cakes for a catalogue: first you set the ones for the picture on the table, then you take the shot. The staging area is that table.',
      task: 'Look at the state with `git status`, then put index.html and cene.txt into the staging area.',
      hint1:
        'First find out what Git sees in the folder. Files it does not track yet are called “untracked”. One command puts them into the staging area, and it takes several files at once.',
      hint2:
        'Type `git status`, then `git add` with the names of both files. `git add .` works too; it adds every file in the folder.',
      learned:
        '`git status` shows the state of the files: untracked, modified and ready to commit.\n`git add file` puts a file into the staging area, and `git add .` adds everything.\nThe staging area is not a snapshot yet: only a commit makes one.',
      real: 'On your computer `git status` looks the same. Run it often: it is your view of the state of the repository.',
      realCode: real('add'),
    },
    commit: {
      title: 'The first snapshot',
      summary: 'git commit, git log',
      story:
        'Both files are waiting in the staging area, and it is time for the first snapshot of the website. Right after that Vesna calls: from today a kifla (bread roll) costs 60 dinars.',
      concept:
        'A commit is a snapshot of every file in the staging area, with a message that says what changed. Every commit remembers the commit before it, and that is how a history is made. On the map every commit is a station. `git log` prints the history, newest first.',
      analogy:
        'A commit is like a photo in an album with a caption under it: you can always look at how everything was that day.',
      task: 'Make a commit, e.g. `git commit -m "Prva verzija sajta"` (first version of the website). Then change the price with `echo "kifla 60" > cene.txt` (or click the file and edit it), add the change and make a second commit. At the end, look at the history with `git log`.',
      hint1:
        'Every change goes the same way: edit the file, put it in the staging area, make a commit. A commit always needs a message.',
      hint2:
        '`git commit -m "message"` makes a snapshot, `git add cene.txt` adds the changed file, and `git log` shows the history.',
      learned:
        '`git commit -m "message"` takes a snapshot of everything in the staging area.\nWork always goes around the same loop: edit, `git add`, `git commit`.\n`git log` shows the history, and `git log --oneline` is the short version.',
      real: 'On your computer it is the same. Every commit gets its own code (hash), so your codes will differ from these.',
      realCode: real('commit'),
    },
    branch: {
      title: 'A new line',
      summary: 'git branch, git switch',
      story:
        'Vesna wants a page with the menu (jelovnik), but only once it is finished. While you work on it, the website on branch main must stay untouched.',
      concept:
        'A branch is just a name that points at one commit. When you make a commit, the name of the current branch moves to it. `git branch name` creates a new branch where you stand, and `git switch name` moves you to it. HEAD shows which branch you are on: on the map it is the “You are here” marker.',
      analogy:
        'Branches are like transit lines that leave from the same station: each goes its own way from there, and the old stations stay shared.',
      task: 'Create branch jelovnik and switch to it. There, make the file jelovnik.html (e.g. `echo "Jelovnik" > jelovnik.html`) and save it in a commit. Branch main should stay where it was.',
      hint1:
        'First create the branch and switch to it, and only then commit. That way the new branch moves, and main stays in place.',
      hint2:
        '`git branch jelovnik`, then `git switch jelovnik`. Then make the file, `git add` and `git commit`.',
      learned:
        'A branch is a name on a commit, so making one is quick and costs nothing.\n`git branch name` creates a branch, `git switch name` moves to it, and `git switch -c name` does both at once.\nA commit moves only the branch you stand on (HEAD).\nThe older command `git checkout name` also moves to a branch.',
      real: 'On your computer it is the same. `git branch` lists the branches, and a star marks the one you are on.',
      realCode: real('branch'),
    },
    'fast-forward': {
      title: 'The menu goes live',
      summary: 'git merge (fast-forward)',
      story:
        'Vesna likes the menu. Now it has to go onto main, the branch the website is published from.',
      concept:
        '`git merge name` merges another branch into the branch you stand on. If main has not moved on since the branch was made, Git has nothing to join: it just moves main forward to the last commit of that branch. That is called a fast-forward and it makes no new commit.',
      analogy:
        'Like a train from a side line that simply goes straight on: no new station is needed, the “main” sign just moves forward.',
      task: 'Switch to branch main and merge branch jelovnik into it.',
      hint1:
        'A merge pulls another branch into the one you stand on. So first you have to be on main.',
      hint2: '`git switch main`, then `git merge jelovnik`.',
      learned:
        '`git merge name` merges branch name into the current branch.\nFast-forward: if the current branch has not moved on, Git just moves it forward.\nBranch jelovnik still exists after the merge. If you do not need it, delete it with `git branch -d jelovnik`.',
      real: 'On your computer it is the same. The word Fast-forward in the output means no new commit was made.',
      realCode: real('fast-forward'),
    },
    merge: {
      title: 'Two lines, one station',
      summary: 'git merge (merge commit)',
      story:
        'On branch akcija (sale) there is an announcement of a weekend discount. Meanwhile, new opening hours of the bakery have arrived on main. Both changes have to be on the website.',
      concept:
        'When both branches have moved on, a fast-forward is not possible. Git then finds their common ancestor, compares what each branch changed and makes a merge commit: a new commit with two parents. On the map it is an interchange where two lines join.',
      analogy:
        'Like an interchange: passengers from two lines arrive at the same place and travel on together from there.',
      task: 'You are on branch main. Merge branch akcija into it.',
      hint1:
        'Changes are pulled into the branch you stand on. Here that is main, and you are on it already.',
      hint2: '`git merge akcija`. Git writes the message of the merge commit by itself.',
      learned:
        'If both branches have moved on, `git merge` makes a merge commit with two parents.\nChanges in different files, or in different parts of the same file, Git joins by itself.\nWhen both branches change the same lines, there is a conflict. That comes in the next levels.',
      real: 'On your computer Git opens an editor here with the message “Merge branch \'akcija\'”. Save and close it and the merge is done. With `git merge akcija -m "message"` no editor opens.',
      realCode: real('merge'),
    },
    conflict: {
      title: 'Who is right?',
      summary: 'merge conflict',
      story:
        'Your colleague Luka set the price of a kifla to 55 dinars on the branch luka, while Vesna told you 60. Both changes are on the same line, so Git does not know which one to keep. Vesna decides: 60 it is.',
      concept:
        'A conflict happens when both branches change the same lines of the same file. Git then stops in the middle of the merge and writes both versions into the file, between markers: from `<<<<<<<` to `=======` is the version from your branch (HEAD), and from `=======` to `>>>>>>>` the version from the other branch. You decide what stays: edit the file and delete the markers, and `git add` and `git commit` finish the merge.',
      analogy:
        'Like two waiters writing different prices on the same board: someone has to wipe off the wrong one and leave one.',
      task: 'Merge branch luka into main. When the conflict appears, open cene.txt (click the file), keep the lines `kifla 60` and `burek 200`, delete the markers and save. Then `git add cene.txt` and `git commit -m "message"`.',
      hint1:
        'A conflict is not an error: Git is just waiting for your decision. In the end no line with `<<<<<<<`, `=======` or `>>>>>>>` may stay in the file.',
      hint2:
        '`git merge luka`, then in the editor keep only the lines kifla 60 and burek 200. Finally `git add cene.txt` and `git commit -m "Spojene cene"`.',
      learned:
        'A conflict happens when two branches change the same lines.\nGit writes both versions between the markers `<<<<<<<`, `=======` and `>>>>>>>`.\nTo solve it: edit the file, delete the markers, `git add`, then `git commit`.\nIf you change your mind in the middle of a merge, `git merge --abort` puts everything back as it was.',
      real: 'On your computer you open the file in your own editor; VS Code also offers buttons to pick a version. During a conflict `git status` shows which files are waiting to be solved.',
      realCode: real('conflict'),
    },
    revert: {
      title: 'A correction, not an erasure',
      summary: 'git revert',
      story:
        'A mistake! The website announced a sale of “everything for 1 dinar”. The website is public and others have the history already, so you do not rewrite it; you add a correction. The opening hours, added after the sale, have to stay.',
      concept:
        '`git revert` makes a new commit that does the opposite of an old one: what the old one added, the revert removes, and the other way round. The old commit stays in the history, so you can always see what happened. You name the commit by its hash or relatively: `HEAD~1` is the commit before the last one.',
      analogy:
        'Like a correction in a newspaper: you do not collect the old copies, you print “a correction to page 3” in the next issue.',
      task: 'Undo the commit "Akcija za vikend" (weekend sale) with `git revert`, so that the commit "Radno vreme" (opening hours) stays.',
      hint1:
        'Revert does not delete a commit, it adds a new one. You only have to tell it which commit to undo: the one before the last.',
      hint2:
        '`git revert HEAD~1`, or `git revert` with the hash of the commit "Akcija za vikend" from the map.',
      learned:
        '`git revert commit` makes a new commit that undoes the changes of an old one.\nThe history does not change, so a revert is safe on a branch others share too.\n`HEAD~1` means “one commit before HEAD”, `HEAD~2` two before, and so on.',
      real: 'On your computer git opens an editor with the message “Revert ...”. Save and close it, or add `--no-edit` so no editor opens.',
      realCode: real('revert'),
    },
    detached: {
      title: 'A walk through the past',
      summary: 'git checkout (detached HEAD)',
      story:
        'Vesna remembers the old title of the website and wants to try a version of it, but so that main stays as it is. First you have to go to the first commit.',
      concept:
        'Normally HEAD points at a branch. `git checkout` with a commit (a hash or `HEAD~2`) takes HEAD straight to that commit: that is a “detached HEAD”. Then you can look at the old files and even make commits, but they have no branch. If you want to keep them, create a branch with `git switch -c name`.',
      analogy:
        'Like visiting an old station off the line: you can walk around there, but if you build a new track, give it a name, or nobody will find it.',
      task: 'Go to the first commit with `git checkout HEAD~2`. Change the title: `echo "Pekara Kifla, od 1985." > index.html`, then make a commit. Finally keep that commit in a new branch stari-naslov (old title).',
      hint1:
        '`HEAD~2` is the commit two steps before the current one. A branch you create after a commit in detached HEAD “picks it up” right away.',
      hint2:
        '`git checkout HEAD~2`, edit the file, `git commit -am "message"` (`-a` adds the modified files by itself), then `git switch -c stari-naslov`.',
      learned:
        '`git checkout commit` takes HEAD to an old commit: that is a detached HEAD.\nCommits made in that state have no branch; keep them with `git switch -c name`.\nYou go back to a branch with `git switch main`.\nThe newer command for going to a commit is `git switch --detach commit`.',
      real: 'On your computer git prints a long warning about the detached HEAD state. Do not worry: it says the same as here.',
      realCode: real('detached'),
    },
    'reset-soft': {
      title: 'Two commits into one',
      summary: 'git reset --soft',
      story:
        'The contact page was saved in two tiny commits. Before anyone sees the history, you want it to be one tidy commit.',
      concept:
        '`git reset` moves a branch back to an older commit. With `--soft` the files and the staging area are not touched: the changes from the skipped commits wait, ready for a new commit. The old commits do not disappear at once, but no branch sees them anymore (they are grey on the map).',
      analogy:
        'Like unpacking two half-empty parcels onto the table and packing everything into one.',
      task: 'Take main back two commits with `git reset --soft HEAD~2`, then save all the changes in one commit.',
      hint1:
        'After a `--soft` reset the changes are in the staging area already, so one commit is all it takes.',
      hint2: '`git reset --soft HEAD~2`, then `git commit -m "Stranica sa kontaktom"`.',
      learned:
        '`git reset --soft commit`: the branch goes back, the changes stay in the staging area.\n`git reset commit` (that is `--mixed`): the changes stay in the files, but outside the staging area.\nReset rewrites history: use it only for commits nobody else has yet.',
      real: 'On your computer `git reset --soft` prints nothing. Check the result with `git log --oneline`.',
      realCode: real('reset-soft'),
    },
    'reset-hard': {
      title: 'Throw the draft away',
      summary: 'git reset --hard',
      story:
        'Vesna did not like the pink background, nor the title with exclamation marks that is not even saved yet. All of it has to go, back to the first version of the website.',
      concept:
        '`git reset --hard` takes a branch back to an older commit and also overwrites the staging area and the files with that snapshot. Every uncommitted change in tracked files is gone. This is the command that really deletes work, so use it with care.',
      analogy: 'Like tearing up a sketch and starting again from the last clean copy.',
      task: 'Go back to the commit "Prva verzija sajta", so that both the commit with the pink background and the change in index.html are gone.',
      hint1:
        'You need a reset that touches the branch, the staging area and the files. The target commit is the one before the last.',
      hint2: '`git reset --hard HEAD~1`.',
      learned:
        '`git reset --hard commit` takes the branch, the staging area and the files back to that commit.\nUncommitted changes in tracked files are lost for good.\n`reset --hard` does not delete untracked files.\nIf the commits are shared with others already, use revert instead of reset.',
      real: 'On your computer it is the same. Before `--hard` it is good to look at `git status`, so you know what you will lose.',
      realCode: real('reset-hard'),
    },
    rebase: {
      title: 'A straight line',
      summary: 'git rebase',
      story:
        'The photo gallery is done on its own branch, but meanwhile the opening hours have arrived on main. Vesna likes a tidy history: no merge commit, one straight line.',
      concept:
        '`git rebase main` takes the commits of your branch and applies them again on top of main, as if the work had started from the newest state. The commits get new hashes, and the old ones stay grey on the map. After that, merging into main is a plain fast-forward.',
      analogy:
        'Like moving a line that branched off at an old station so that it starts from the last one: same route, new starting point.',
      task: 'You are on branch galerija (gallery). Move it onto the tip of main with `git rebase main`, then switch to main and merge the gallery into it (it will be a fast-forward).',
      hint1:
        'A rebase is done from the branch you move, and you name the branch it goes onto. After that main only has to move forward.',
      hint2: '`git rebase main`, then `git switch main` and `git merge galerija`.',
      learned:
        '`git rebase branch` applies your commits again on top of another branch.\nThe history becomes a straight line, and the commits get new hashes.\nRebase rewrites history: do not do it on branches others already use.\nRebase and merge give the same files; only the shape of the history differs.',
      real: 'On your computer it is the same. If a rebase hits a conflict, git stops and asks you to solve it, then `git rebase --continue`. We do not practise that here yet.',
      realCode: real('rebase'),
    },
    clone: {
      title: 'A copy from the Depo',
      summary: 'git clone',
      story:
        'Your teammate Kolega has put the bakery website on the Depo, so the whole team works on the same project. There is no project on your computer yet: the folder /home/ti is empty.',
      concept:
        'The Depo is a server that keeps the shared repository; in the real world that is GitHub. `git clone address` downloads the whole repository from the server: every commit, branch and file. The copy remembers where it came from under the name origin, and you see the server’s branches as `origin/main`: the last thing your computer knows about branch main on the Depo.',
      analogy:
        'Like copying the whole timetable at the depot: you get every line and station, and the copy says which depot it came from.',
      task: 'Download the project from the Depo: `git clone https://depo.komitaj/kifla/pekara.git`. You can also see the address in the Depo tab, under Expand.',
      hint1:
        'A repository from a server does not need git init: one command creates the folder and brings the whole history.',
      hint2: '`git clone` and the address of the repository. Tab completes the address.',
      learned:
        '`git clone address` downloads the whole repository: commits, branches and files.\nIn the copy the server is called origin.\n`origin/main` shows where main was on the server when your computer last asked.\nYou clone once; after that, fetch, pull and push do the work.',
      real: 'On your computer the address is from real GitHub, e.g. https://github.com/vesna/pekara.git, and git also prints download lines (remote: Enumerating objects...). After the clone, go into the folder with `cd pekara`; in the game that happens by itself.',
      realCode: real('clone'),
    },
    push: {
      title: 'Send it to the Depo',
      summary: 'git push',
      story:
        'Burek is coming onto the price list. A commit with that change will be only on your computer: Kolega and the website will not see it until you send it to the Depo.',
      concept:
        'A commit is local: it lives only in your repository. `git push` sends your new commits to the server and moves the branch there. After the push `origin/main` moves too, since your computer now knows main on the Depo is where yours is. `git status` tells how many commits your branch is ahead of the server.',
      analogy:
        'Like drawing a new station on your copy of the map and taking it to the depot so they draw it on the main map too.',
      task: 'Add the line `burek 250` at the end of cene.txt, save it in a commit and send it to the Depo with `git push`. After the push, look at the Depo tab.',
      hint1:
        'First a commit as before: add, then commit. `git status` after the commit says the branch is ahead of origin/main.',
      hint2:
        '`echo "burek 250" >> cene.txt`, `git add cene.txt`, `git commit -m "Burek na cenovniku"`, then `git push`.',
      learned:
        'A commit is only on your computer until you push it.\n`git push` sends commits to the server and moves the branch there.\nA branch you got with clone already knows where it goes, so a plain `git push` is enough.\n`git status` shows how far the branch is ahead of or behind the server.',
      real: 'On your computer GitHub asks you to sign in the first time (in the browser or with a token). Git also prints upload lines (Enumerating objects..., Writing objects...).',
      realCode: real('push'),
    },
    fetch: {
      title: 'What is new on the Depo',
      summary: 'git fetch',
      story:
        'This morning Kolega added the opening hours and pushed them to the Depo. Your computer does not know yet: `git status` still says everything is fine.',
      concept:
        'Git does not ask the server by itself. `origin/main` is just a memory of where main was on the Depo at the last contact. `git fetch` downloads new commits from the server and moves `origin/main`, but does not touch your branch main or your files. You see what came with `git status` or `git log origin/main`, and merge it with `git merge origin/main`.',
      analogy:
        'Like calling the depot and noting the timetable changes on the side: you change your own map only when you decide to.',
      task: 'Get what is new with `git fetch` and look at `git status`. Then merge Kolega’s commit into your branch main with `git merge origin/main`.',
      hint1:
        'After the fetch, `origin/main` is ahead of your branch main. Merging it is a fast-forward.',
      hint2: '`git fetch`, `git status`, then `git merge origin/main`.',
      learned:
        '`git status` does not ask the server: it knows only what the last contact brought.\n`git fetch` brings new commits and moves `origin/main`, but does not touch your branches and files.\nAfter a fetch you review what came, then merge it with `git merge origin/main`.',
      real: 'On your computer it is the same. Fetch is safe at any time: it changes nothing of yours.',
      realCode: real('fetch'),
    },
    pull: {
      title: 'Fetch and merge at once',
      summary: 'git pull',
      story:
        'Kolega has pushed the daily menu and a new price for pogača. This time the news should arrive right away, with one command.',
      concept:
        '`git pull` is fetch and merge in one command: it downloads new commits from the server and merges them into the branch you are on right away. When you have no new commits of your own, the merge is a fast-forward: the branch just moves forward.',
      analogy:
        'Like the depot not only telling you the timetable changes but drawing them on your map right away.',
      task: 'Bring Kolega’s commits into your branch main with `git pull`.',
      hint1: 'One command does both the fetch and the merge.',
      hint2: '`git pull`.',
      learned:
        '`git pull` is `git fetch` plus a merge of the branch your branch tracks.\nWithout new commits of your own it is a fast-forward.\nPull before you start working, so you begin from the newest state.',
      real: 'On your computer it is the same, with download lines (remote: Enumerating objects...).',
      realCode: real('pull'),
    },
    rejected: {
      title: 'Someone was faster',
      summary: 'rejected push, git pull',
      story:
        'Pogača goes onto the price list. Meanwhile Kolega works on the daily menu, on their own computer.',
      concept:
        'A push goes through only if the branch on the server moves forward without losing anyone else’s commits. If someone has pushed their commits in the meantime, git rejects your push so as not to overwrite them. The fix is `git pull`, so Kolega’s work joins yours, then `git push` again. When the branches have diverged, pull asks you to choose how: `--no-rebase` makes a merge commit, and `--rebase` moves your commit on top of Kolega’s.',
      analogy:
        'Like bringing your map to the depot, where they have drawn a new station in the meantime: first you copy theirs, then you add yours.',
      task: 'Add the line `pogača 80` at the end of cene.txt, commit and push it with `git push`. If the Depo refuses, join Kolega’s work with `git pull` and push again.',
      hint1:
        'A rejected push breaks nothing. First bring in Kolega’s commit, then push both. Pull asks for a choice here: `--no-rebase` or `--rebase`.',
      hint2: '`git pull --no-rebase` (or `git pull --rebase`), then `git push`.',
      learned:
        'A push is rejected when the server has commits you do not have (“fetch first”).\nThen `git pull`, and `git push` again.\nWhen the branches have diverged, `git pull --no-rebase` makes a merge commit, and `git pull --rebase` moves your commits on top.\nThe choice is remembered once and for all with `git config pull.rebase false` (merge) or `true` (rebase).',
      real: 'On your computer it is the same. Git for Windows usually sets `pull.rebase false` when it is installed, so there a plain `git pull` merges right away. On other systems git asks you to choose, as here.',
      realCode: real('rejected'),
    },
    'push-upstream': {
      title: 'A new branch on the Depo',
      summary: 'git push -u',
      story:
        'Vesna wants a weekend sale (akcija) on the website, but only after Kolega reviews it. The sale goes on its own branch, and that branch has to be on the Depo too.',
      concept:
        'A branch made on your computer does not exist on the server and does not know where to go, so a plain `git push` refuses. `git push -u origin akcija` creates branch akcija on the Depo and remembers the link (upstream): your branch akcija tracks `origin/akcija`. From then on a plain `git push` and `git pull` are enough, and `git status` compares the branch with the server.',
      analogy:
        'Like opening a new line: first you register it at the depot, and from then on every tram on it knows which depot it returns to.',
      task: 'Create branch akcija with a file akcija.txt in it containing `Dva bureka za 400` (two bureks for 400). Commit and send the branch to the Depo so that it tracks it: `git push -u origin akcija`.',
      hint1:
        '`-u` (long: `--set-upstream`) sends the branch and remembers that it tracks the branch on the server.',
      hint2:
        '`git switch -c akcija`, `echo "Dva bureka za 400" > akcija.txt`, `git add akcija.txt`, `git commit -m "Akcija"`, then `git push -u origin akcija`.',
      learned:
        'A new local branch does not exist on the server until you push it.\n`git push -u origin branch` sends the branch and sets up tracking (upstream).\nAfter that a plain `git push` and `git pull` are enough.\n`git branch -vv` shows which branch on the server each of yours tracks.',
      real: 'On your computer it is the same. Without `-u`, git prints the exact command for it: `git push --set-upstream origin akcija`.',
      realCode: real('push-upstream'),
    },
    'pull-request': {
      title: 'A request to merge',
      summary: 'pull request, review, Merge',
      story:
        'The sale is ready on branch akcija, and the branch is on the Depo already. Vesna has set up the Depo so that nothing goes into main without a review: someone from the team has to look and approve.',
      concept:
        'A pull request (PR for short) is a request on the Depo: “please merge my branch into main”. On it the team sees the commits, writes comments and gives a review: approves or asks for changes. While the PR waits, the branch can grow: every new push shows up in the PR at once. Once it is approved, the Merge button on the Depo makes a merge commit in main. On your computer main moves only after `git pull`.',
      analogy:
        'Like proposing a new line: the draft goes to a committee, the committee asks for changes, you make them, and only when the committee signs does the line go into the timetable.',
      task: 'On the Depo (Expand, then Pull requests), open a pull request from branch akcija into main. Do what Kolega asks in the review and push. When the approval arrives, merge the PR with the Merge button. Finally switch to main and bring in the merge with `git pull`.',
      hint1:
        'A pull request is made on the site, not in the terminal. Changes after a review go on the same branch akcija: commit and push, and the PR updates by itself.',
      hint2:
        'New pull request from akcija into main. Kolega asks for the line `Važi do nedelje` (valid until Sunday) in akcija.txt: `echo "Važi do nedelje" >> akcija.txt`, `git commit -am "Rok akcije"`, `git push`. After the approval, Merge, then `git switch main` and `git pull`.',
      review1: 'Nice! Just add how long the sale lasts: the line “Važi do nedelje” in akcija.txt.',
      review2: 'Now it is all there. Approved.',
      learned:
        'A pull request is a request to merge a branch, with a review and comments.\nA review approves or asks for changes; the changes are sent with a plain push to the same branch.\nThe Merge button on the Depo makes a merge commit in main.\nYour main moves only after `git pull`.',
      real: 'On GitHub it is the same: the “Compare & pull request” button, the “Files changed” tab for the review and the green “Merge pull request” button. Git on your computer knows nothing about pull requests; it sees only branches, push and pull.',
      realCode: real('pull-request'),
    },
    'pr-conflict': {
      title: 'A conflict in a pull request',
      summary: 'a pull request with a conflict',
      story:
        'Your pull request raises the price of a kifla to 70. Meanwhile Kolega has set 65 on main, so the Depo reports a conflict and the Merge button does not work.',
      concept:
        'The Depo cannot solve a conflict by itself, since it does not know which price is right. The conflict is solved on your computer, on the branch of the pull request: get the new main (`git fetch`), merge it into your branch (`git merge origin/main`), solve the conflict as before and push the branch (`git push`). The PR updates and the Merge button works again.',
      analogy:
        'Like two drafts of the same station arriving at the depot: neither is drawn until their author makes them into one.',
      task: 'Open the pull request on the Depo and see why Merge does not work. Then, on branch cene, merge the newest main, solve the conflict in cene.txt (the price stays 70), commit and push, then merge the PR with the Merge button.',
      hint1:
        'The conflict is solved on the branch of the pull request: merge the newest main from the Depo into it.',
      hint2:
        '`git fetch`, `git merge origin/main`, edit cene.txt (keep `kifla 70`, no markers), `git add cene.txt`, `git commit -m "Spojen main"`, `git push`, then Merge on the Depo.',
      learned:
        'When a pull request has a conflict, the Depo cannot merge it.\nThe conflict is solved locally: merge the newest main into your branch, solve the conflict, then push.\nA pull request follows its branch, so it updates by itself after the push.',
      real: 'GitHub says “This branch has conflicts that must be resolved”. For easy conflicts there is also a “Resolve conflicts” button in the browser, but the way on your computer always works.',
      realCode: real('pr-conflict'),
    },
    fork: {
      title: 'Someone else’s repository',
      summary: 'fork, git remote add',
      story:
        'Kolega also has a recipe website of their own on the Depo. The recipe for pogača is ready on your branch pogaca, but the repository belongs to Kolega: you can clone it, but not write to it.',
      concept:
        'A fork is your own copy of someone else’s repository on the Depo, and you may push to it. On your computer you add it as a new connection: `git remote add moj address`, while origin still points at the original. You push the branch to your fork, then open a pull request from the fork into the original. The owner decides whether to merge it.',
      analogy:
        'Like not being allowed to draw on someone else’s map: you make your own copy, draw your proposal and send it to the owner.',
      task: 'Try `git push -u origin pogaca` and see what the Depo says. Then on the Depo (Expand) make a Fork, add it as the remote `moj` (mine; address: https://depo.komitaj/ti/recepti.git), push the branch with `git push -u moj pogaca` and open a pull request from ti:pogaca into main of Kolega’s repository.',
      hint1:
        'Fork is a button on the Depo. After that your computer needs to know the fork’s address: that is a new connection (remote) next to origin.',
      hint2:
        'Fork on the Depo, `git remote add moj https://depo.komitaj/ti/recepti.git`, `git push -u moj pogaca`, then New pull request from `ti:pogaca` into `main`.',
      review: 'Thanks for the recipe! Merging.',
      learned:
        'You cannot push to someone else’s repository (Permission denied, error 403).\nA fork is your own copy on the server, and you may write to it.\n`git remote add name address` adds a new connection next to origin.\nA pull request from a fork goes into the original, and the owner merges it.',
      real: 'On GitHub it is the same: the Fork button at the top right, then “Contribute” and “Open pull request”. The fork’s address has your user name instead of the owner’s.',
      realCode: real('fork'),
    },
  },
  explain: {
    notARepo: 'This folder is not a git repository yet. Type git init first.',
    initDone:
      'An empty repository was created. Git tracks this folder now, and the first branch is called {branch}.',
    initAgain: 'The repository exists already. Running git init again deletes nothing.',
    addDone: 'The changes are in the staging area: they will be part of the next commit.',
    addNothing: 'No file was given. Try git add file-name, or git add . for everything.',
    addNoMatch: 'File {file} does not exist. Check the name with ls.',
    commitDone:
      'Commit {hash} was made: a snapshot of every file in the staging area. Branch {branch} points at it now.',
    commitNothing: 'There is nothing to commit. First change a file and add it with git add.',
    commitEmptyMessage: 'A commit message cannot be empty. Write briefly what changed.',
    commitNeedsMessage:
      'Give the commit a message: git commit -m "What changed". Real git would open an editor here.',
    noCommitsYet: 'There are no commits yet, so there is no history to show.',
    branchCreated:
      'Branch {branch} was created. It is just a new label on the same commit; you are still on the old branch.',
    branchExists: 'Branch {branch} exists already. Pick another name, or go to it with git switch.',
    branchInvalidName:
      'The branch name {branch} is not allowed. Use letters, numbers and dashes, no spaces.',
    branchNoCommits: 'You can create a branch only once there is at least one commit.',
    branchDeleted: 'Branch {branch} was deleted. The commits stay; only the label is gone.',
    branchNotMerged:
      'Branch {branch} has commits that are not merged anywhere. To delete it anyway, use git branch -D.',
    branchDeleteCurrent: 'You cannot delete the branch you stand on. Switch to another one first.',
    branchNotFound: 'No such branch or commit. git branch lists the branches.',
    switched:
      'You are on branch {branch} now. The files in the folder look as they do on that branch.',
    switchedNew: 'Branch {branch} was created and you are on it.',
    alreadyOnBranch: 'You are on branch {branch} already.',
    switchInvalidRef: 'Branch {ref} does not exist. git switch -c {ref} creates a new branch.',
    switchLocalChanges:
      'You have unsaved changes in files ({files}) that switching would overwrite. Commit them first.',
    switchUntrackedOverwritten:
      'An untracked file ({files}) would be overwritten. Delete it, rename it, or add and commit it.',
    checkoutNoMatch: 'There is no branch, commit or file {ref}.',
    unknownCommand: 'The command {command} does not exist in this game. Type help for the list.',
    unknownCommandSuggest: 'The command {command} does not exist. Did you mean {suggestion}?',
    shellNoFolders:
      'In the game you work in one folder (pekara), without subfolders, so {command} is not needed here.',
    shellNoEditor:
      'You edit a file by clicking it in the list of files, or with echo "text" > file.',
    unknownGitCommand: 'Git does not know the command {command}. Did you mean git {suggestion}?',
    unknownGitCommandNoSuggest:
      'Git does not know the command {command}. help lists the commands the game knows.',
    commitUnquoted:
      'A message with spaces needs quotes: git commit -m "{message}". Without them git thinks the other words are file names.',
    mergeNeedsBranch:
      'Say which branch to merge: git merge branch-name. git branch lists the branches.',
    unsupported:
      'The command {command} is not part of the game yet. Real git has it, but we do not practise it here.',
    shellNoSuchFile: 'File {file} does not exist. Check the name with ls.',
    shellInvalidName:
      'The file name {file} is not allowed. There are no folders in the game, only plain files.',
    parseError: 'The command is not complete. Check that the quotes are closed.',
    help: 'Git: init, add, status, commit, log, branch, switch, checkout, diff, merge, revert, reset, rebase, rm, clone, remote, fetch, push, pull, config. Files: touch, echo "text" > file, cat, ls, rm, clear. Tab completes commands, branches and files. The book in the top bar explains every command with examples.',
    mergeAlreadyUpToDate:
      'Branch {branch} is already contained in your branch. There is nothing to merge.',
    mergeFastForward:
      'Fast-forward: your branch was just moved forward to {to}. No new commit is needed.',
    mergeDone:
      'Merge commit {hash} was made with two parents: your branch and {branch} are joined.',
    mergeConflict:
      'Conflict! Both branches changed the same lines in {files}. Open the file, choose what stays, then git add and git commit.',
    mergeNotPossible:
      'First finish the merge in progress: solve the conflicts and commit, or git merge --abort.',
    mergeNothingToMerge: 'There is no branch or commit {ref} that could be merged.',
    mergeLocalChanges: 'You have changes the merge would overwrite ({files}). Commit them first.',
    mergeNoAbort: 'No merge is in progress, so there is nothing to stop.',
    mergeAborted: 'The merge was stopped. Everything is back as it was before git merge.',
    mergeConcluded: 'The merge is finished with commit {hash}. The conflict is solved.',
    commitUnmerged: 'Files {files} still have a conflict. Solve them and mark them with git add.',
    detached:
      'HEAD is detached now: it points straight at commit {hash}, not at a branch. Commits you make here have no branch of their own.',
    detachedLeavingCommits:
      'You are leaving {count} commits without a branch. If you need them, create a branch: git branch name {hash}.',
    switchNeedsDetach:
      'git switch needs a branch. To go to commit {ref}, use git switch --detach {ref}.',
    revertDone:
      'New commit {hash} undoes the changes from {reverted}. The history stays untouched.',
    revertMerge: 'Commit {hash} is a merge commit; reverting it is not part of the game.',
    revertConflictUnsupported:
      'Reverting commit {hash} would cause a conflict, and the game does not support that yet. Nothing was changed.',
    revertLocalChanges: 'You have uncommitted changes. Commit them first, then revert.',
    resetSoft:
      'The branch is back at {hash}. The changes from the undone commits wait in the staging area.',
    resetMixed:
      'The branch is back at {hash}. The changes are still in the files, but not in the staging area.',
    resetHard: 'The branch and the files are back at {hash}. Uncommitted changes are lost.',
    resetPaths:
      'File {files} was taken out of the staging area. The changes in the file itself stay.',
    resetBadRevision: 'There is no commit or file {ref}.',
    resetSoftInMerge:
      'A --soft reset is not possible in the middle of a merge. Use git merge --abort.',
    rebaseDone:
      'The commits of branch {branch} were applied again on {onto}. They got new hashes, and the history is a straight line now.',
    rebaseUpToDate: 'Branch {branch} already starts from {onto}. No rebase is needed.',
    rebaseFastForward: 'Branch {branch} was just moved forward to {onto}.',
    rebaseBadUpstream: 'There is no branch or commit {ref}.',
    rebaseDirty: 'You have uncommitted changes. Rebase needs a clean folder: commit first.',
    rebaseConflictUnsupported:
      'Rebasing onto {onto} would cause a conflict at commit {hash}, and the game does not support that yet. Nothing was changed.',
    badRevision: 'There is no commit {ref}.',
    cloneDone:
      'The project was cloned from {url} into the folder {dir}: the whole history arrived, and branch {branch} tracks origin/{branch}. The remote repository is called origin now.',
    cloneEmpty:
      'An empty repository was cloned into the folder {dir}. Branch {branch} already tracks origin/{branch}, so the first git push does not need -u.',
    cloneNoRepo: 'There is no repository {url} on the Depo. Check the address.',
    cloneDestExists: '{dir} exists here already, so git will not overwrite it.',
    cloneInsideRepo:
      'You are inside a repository already. In the game you clone from an empty folder, outside a project.',
    cloneNeedsUrl: 'Say what to clone: git clone repository-address.',
    remoteList:
      'These are the remote repositories this project knows. With -v you see their addresses too.',
    remoteAdded:
      'Remote {remote} was added with the address {url}. Nothing has been sent or downloaded yet: git push and git fetch do that.',
    remoteExists: 'Remote {remote} exists already. git remote -v shows the addresses.',
    remoteRemoved:
      'Remote {remote} was removed, together with its {remote}/* branches. Nothing changed on the Depo itself.',
    remoteNotFound: 'There is no remote {remote}. git remote lists them.',
    remoteNoRepo:
      'Git cannot find the repository {remote}. Check the remote name (git remote -v) and the address.',
    noRemote: 'This project has no remote. Add one with git remote add origin address.',
    fetchDone:
      'What is new on {remote} was downloaded. Only the {remote}/* branches changed; your branches and files are untouched.',
    fetchUpToDate:
      'There is nothing new on {remote}. Your {remote}/* branches are up to date already.',
    pushDone:
      'The commits were sent to {remote}: branch {branch} on the Depo now points where yours does.',
    pushUpToDate: 'The Depo has everything you have already. There is nothing to send.',
    pushDenied:
      'The Depo refuses the push: the repository belongs to the user {owner}, and you may not write to it. Make your own copy (Fork on the Depo) and push there.',
    pushRejectedFetchFirst:
      'The push was rejected: branch {branch} on the Depo got commits you do not have (probably from Kolega). Get them first with git pull, then git push again.',
    pushRejectedNonFastForward:
      'The push was rejected: your branch {branch} and the one on the Depo have diverged. Join them with git pull, then git push again.',
    pushNoUpstream:
      'Branch {branch} does not track any branch on the Depo yet. Send it the first time with git push -u {remote} {branch}; after that git push is enough.',
    pushNoSuchRef: 'There is no local branch {ref} that git could send.',
    pushDeleted:
      'Branch {branch} was deleted from the Depo. Your local branch (if you have one) still exists.',
    pushDeleteMissing: 'There is no branch {branch} on the Depo, so there is nothing to delete.',
    pushDetached:
      'HEAD is not on a branch, so git does not know which branch to send. Switch to a branch or create a new one.',
    pushUpstreamMismatch:
      'Branch {branch} tracks a branch with another name ({upstream}). For such a push, give the name: git push origin HEAD:name.',
    pullFastForward:
      'New commits from {remote}/{branch} were downloaded and your branch moved forward (fast-forward). The files are updated.',
    pullMerged:
      'Pull downloaded the commits from {remote}/{branch} and joined them with yours in a new merge commit. You can git push now.',
    pullConflict:
      'Pull downloaded the commits, but both you and Kolega changed the same places in {files}. Solve the conflict, then git add and git commit.',
    pullRebased:
      'Pull downloaded the commits from {remote}/{branch}, and your commits were applied again on top of them. The history is a straight line.',
    pullUpToDate: 'There is nothing on {remote}/{branch} that you do not have already.',
    pullDivergent:
      'Both you and the Depo have new commits. Git asks you to choose how to join them: git pull --no-rebase (a merge commit) or git pull --rebase (a straight line).',
    pullNotFastForward:
      'The branches have diverged, so a fast-forward is not possible. Try git pull --no-rebase or git pull --rebase.',
    pullNoUpstream:
      'Git does not know which branch to pull from. Name it (git pull origin {branch}) or set it up with git push -u.',
    pullRebaseDirty:
      'You have uncommitted changes. A pull with rebase needs a clean folder: commit first.',
    pullNoRemoteRef: 'There is no branch {branch} on the Depo.',
    pullUnmerged:
      'The previous merge is not finished yet. Solve the conflict and commit before a new pull.',
    trackingSetUp:
      'Branch {branch} tracks {upstream} now: git status shows how far ahead or behind it is, and git pull and git push know where to go.',
    upstreamUnset: 'Branch {branch} no longer tracks any remote branch.',
    configSet: 'Setting {key} is {value} now.',
    configValue: 'Setting {key} has the value {value}.',
    configUnset: 'Setting {key} was removed.',
    configUnsupported:
      'The game keeps only pull.rebase and pull.ff. Real git has many more settings ({key} is one of them).',
  },
}
