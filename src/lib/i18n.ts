export type LanguageCode = 'en' | 'te' | 'hi';

export interface TranslationDictionary {
  // Navigation & Topbar
  appName: string;
  tagline: string;
  navDashboard: string;
  navChallenge: string;
  navLibrary: string;
  navProgress: string;
  aiPromptAcademy: string;
  guestLearner: string;
  guestMode: string;
  guestDeviceNote: string;
  signInToSync: string;

  // Landing Page
  landingTitle: string;
  landingTagline: string;
  landingDescription: string;
  startTraining: string;
  tryAsGuest: string;
  whatYouGet: string;
  feat1Title: string;
  feat1Desc: string;
  feat2Title: string;
  feat2Desc: string;
  feat3Title: string;
  feat3Desc: string;
  feat4Title: string;
  feat4Desc: string;

  // Dashboard Page
  dashboardTitle: string;
  dashboardSubtitle: string;
  trainingHome: string;
  freeSandbox: string;
  totalXp: string;
  streak: string;
  days: string;
  day: string;
  currentLevel: string;
  maxRank: string;
  levelProgress: string;
  continue: string;
  recommendedNext: string;
  dailyChallengeGoal: string;
  target: string;
  perDay: string;
  passed: string;
  dailyGoalAchieved: string;
  completeMore: string;
  weeklyActivity: string;
  weeklyActivitySubtitle: string;
  dailyChallenge: string;
  startDailyChallenge: string;
  skill: string;
  fiveSkillRadar: string;
  radarSubtitle: string;
  weakestFocus: string;
  noAttemptsYet: string;
  sixLearningTracks: string;
  tracksSubtitle: string;
  miniLessonBtn: string;
  sandboxTitle: string;
  sandboxSubtitle: string;
  clear: string;
  aiResponse: string;
  promptStrength: string;
  coachTips: string;

  // Challenge Page
  selectTrack: string;
  selectLevel: string;
  timedMode: string;
  timer: string;
  newChallenge: string;
  challengeGoal: string;
  rulesChecklist: string;
  rulesChecked: string;
  hint: string;
  hideHint: string;
  loadWeakStarter: string;
  demoMode: string;
  yourPromptEditor: string;
  editorInstructions: string;
  editorPlaceholder: string;
  runAndJudge: string;
  runningEvaluation: string;
  judgeWords: string;
  sentences: string;
  lines: string;
  xpEarned: string;
  judgeFeedback: string;
  nextTip: string;
  explainScore: string;
  generateCoachExplanation: string;
  yourPrompt: string;
  runnerOutput: string;
  coachImprovedPrompt: string;
  coachRunnerOutput: string;
  whatChanged: string;
  saveMyPrompt: string;
  saveCoachPrompt: string;
  saved: string;
  saving: string;
  shareAchievement: string;
  scorePass: string;
  scoreClose: string;
  scoreNeedsWork: string;
  rubricClarity: string;
  rubricContext: string;
  rubricConstraints: string;
  rubricFormat: string;
  rubricGoalFit: string;

  // Library Page
  promptLibrary: string;
  librarySubtitle: string;
  searchPrompts: string;
  addCustomPrompt: string;
  close: string;
  promptTitle: string;
  tagsLabel: string;
  promptText: string;
  savePrompt: string;
  all: string;
  mySavedAndCustom: string;
  starterPlaybook: string;
  copy: string;
  copied: string;
  tryInSandbox: string;
  noMatchingPrompts: string;
  resetFilters: string;

  // Progress & Achievements
  progressTitle: string;
  achievementsBadges: string;
  unlocked: string;
  locked: string;
  rankJourney: string;
  awayFrom: string;
  topRankReached: string;
  attempts: string;
  bestScore: string;
  skillBreakdown: string;
  bestScoresAllTracks: string;
  clickCellToPractice: string;
  notTried: string;
  attemptHistory: string;
  logged: string;
  compareLatestTwo: string;
  compareWithLatest: string;
  resetGuestProgress: string;
  clearLocalProgress: string;
  yesReset: string;
  noScoredPrompts: string;
  startAChallenge: string;
  pass: string;
  fail: string;
  scoreDifference: string;
  pts: string;
  attemptAOlder: string;
  attemptBNewer: string;
  closeComparison: string;
  fullPrompt: string;
  coachFeedback: string;

  // Leaderboard
  globalLeaderboard: string;
  leaderboardSubtitle: string;
  yourXp: string;
  loadingLeaderboard: string;
  noLeaderboardEntries: string;
  signInToJoinLeaderboard: string;

  // Settings & Account Sheet
  accountSettings: string;
  editProfile: string;
  guestOnDevice: string;
  preferences: string;
  language: string;
  appearance: string;
  reduceGlass: string;
  haptics: string;
  dailyReminder: string;
  installApp: string;
  dataBackup: string;
  exportProgress: string;
  importProgress: string;
  clearDataDevice: string;
  signOut: string;
  leaveGuestMode: string;
  sendFeedback: string;
  privacyNote: string;
  cancel: string;
  saveChanges: string;
  displayNameField: string;
  shortBio: string;
  learningGoal: string;
  uploadPhoto: string;
  removePhoto: string;
  pickPreset: string;

  // Sign In Sheet
  cloudAuth: string;
  syncTraining: string;
  syncSubtitle: string;
  benefit1: string;
  benefit2: string;
  benefit3: string;
  continueWithGoogle: string;
  maybeLater: string;
  signedInSuccess: string;
  progressSynced: string;

  // Onboarding Modal
  welcomeToGym: string;
  stepOf: string;
  whatCallYou: string;
  nameAppearDesc: string;
  chooseAvatar: string;
  chooseAvatarDesc: string;
  selectLearningGoal: string;
  goalDesc: string;
  skipOnboarding: string;
  back: string;
  continueBtn: string;
  startGym: string;

  // Share Card Modal
  shareAchievementModal: string;
  score: string;
  challengeCompleted: string;
  includePromptCheckbox: string;
  downloadCertificate: string;
  shareAchievementBtn: string;
  copiedToClipboard: string;

  // Offline Banner
  offlineNotice: string;

  // MiniLesson Modal
  miniLesson: string;
  keyTakeaways: string;
  weakPrompt: string;
  strongPrompt: string;
  whyItWorksMini: string;
  gotIt: string;

  // Extra UI helpers
  beginner: string;
  student: string;
  developer: string;
  teacher: string;
  settings: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  dataStorage: string;
  exportData: string;
  importData: string;
  clearDataOnDevice: string;
  signInWithGoogle: string;
  resetProgress: string;
  feedback: string;
  learningTracks: string;
  track: string;
  passedCount: string;
  l4Boss: string;
  level: string;
  sixtySecondLesson: string;
  sandbox: string;
  runningPrompt: string;
  sandboxPlaceholder: string;
  runInSandbox: string;
}

export type TranslationKey = keyof TranslationDictionary;

export const DICTIONARIES: Record<LanguageCode, TranslationDictionary> = {
  en: {
    appName: 'Prompt Gym',
    tagline: 'Learn to talk to AI by playing a game',
    navDashboard: 'Dashboard',
    navChallenge: 'Challenge',
    navLibrary: 'Library',
    navProgress: 'Progress',
    aiPromptAcademy: 'AI Prompt Academy',
    guestLearner: 'Guest Learner',
    guestMode: 'guest mode',
    guestDeviceNote: 'Playing as Guest — progress is saved on this device.',
    signInToSync: 'Sign in with Google to sync across devices.',

    landingTitle: 'Prompt Gym',
    landingTagline: 'Learn to talk to AI by playing a game',
    landingDescription: 'Bite-sized missions, instant AI coaching, and practical templates built for college students and beginners.',
    startTraining: 'Start training',
    tryAsGuest: 'Try as guest',
    whatYouGet: 'What you get',
    feat1Title: '60-second mini-lessons',
    feat1Desc: 'Quick lessons before every track.',
    feat2Title: 'Simulated challenges',
    feat2Desc: 'Practice with goals that match real-world prompting.',
    feat3Title: 'Instant rubric scoring',
    feat3Desc: 'An AI judge scores your prompt in seconds.',
    feat4Title: 'Multi-language coaching',
    feat4Desc: 'Hints and feedback in English, Telugu and Hindi.',

    dashboardTitle: 'Prompt Gym Dashboard',
    dashboardSubtitle: 'Track your 5 prompting skills, daily goals, and master all 6 tracks.',
    trainingHome: 'Training Home',
    freeSandbox: 'Free Sandbox',
    totalXp: 'Total XP',
    streak: 'Streak',
    days: 'days',
    day: 'day',
    currentLevel: 'Current Level',
    maxRank: 'Max Rank',
    levelProgress: 'Level Progress',
    continue: 'Continue',
    recommendedNext: 'Recommended next',
    dailyChallengeGoal: 'Daily Challenge Goal',
    target: 'Target:',
    perDay: '/day',
    passed: 'passed',
    dailyGoalAchieved: '🎉 Daily goal achieved!',
    completeMore: 'Complete {count} more challenge today',
    weeklyActivity: 'Weekly Activity',
    weeklyActivitySubtitle: 'Passed challenges over past 7 days',
    dailyChallenge: 'Daily Challenge',
    startDailyChallenge: 'Start Daily Challenge',
    skill: 'Skill',
    fiveSkillRadar: '5-Skill Prompt Radar',
    radarSubtitle: 'Your average Judge rubric profile across all evaluated attempts.',
    weakestFocus: 'Weakest focus:',
    noAttemptsYet: 'No attempts yet',
    sixLearningTracks: '6 Learning Tracks',
    tracksSubtitle: 'Read a 60-second mini-lesson or jump straight into any Level 1–4 mission.',
    miniLessonBtn: '60s Lesson',
    sandboxTitle: 'Free Prompt Sandbox',
    sandboxSubtitle: 'Build or paste any prompt using the blocks below, then run it for a live AI reply and upgrade tips.',
    clear: 'Clear',
    aiResponse: 'AI Response',
    promptStrength: 'Prompt Strength',
    coachTips: 'Coach Tips',

    selectTrack: 'Select Track',
    selectLevel: 'Select Level',
    timedMode: 'Timed Mode',
    timer: 'Timer',
    newChallenge: 'New Challenge',
    challengeGoal: 'Challenge Goal',
    rulesChecklist: 'Rules Checklist',
    rulesChecked: 'checked',
    hint: 'Hint',
    hideHint: 'Hide Hint',
    loadWeakStarter: 'Load weak starter to compare',
    demoMode: 'Demo mode',
    yourPromptEditor: 'Your Prompt Editor',
    editorInstructions: 'Click any block chip to insert a template, edit the brackets, then run and judge.',
    editorPlaceholder: 'Write a clear, structured prompt that satisfies all rules in the checklist...',
    runAndJudge: 'Run and judge',
    runningEvaluation: 'Runner is answering and Judge is scoring your prompt...',
    judgeWords: 'Judge Words',
    sentences: 'Sentences',
    lines: 'Lines',
    xpEarned: 'XP Earned',
    judgeFeedback: 'Judge Feedback',
    nextTip: 'Next Tip',
    explainScore: 'Explain my score (Coach):',
    generateCoachExplanation: 'Generate Coach Explanation',
    yourPrompt: 'Your Prompt',
    runnerOutput: 'Runner Output (Your Prompt)',
    coachImprovedPrompt: "Coach's Improved Prompt",
    coachRunnerOutput: 'Coach Runner Output',
    whatChanged: 'What changed and why',
    saveMyPrompt: 'Save My Prompt',
    saveCoachPrompt: 'Save Coach Prompt',
    saved: 'Saved',
    saving: 'Saving...',
    shareAchievement: 'Share Achievement Card',
    scorePass: 'Pass (70+)',
    scoreClose: 'Close (50–69)',
    scoreNeedsWork: 'Needs Work (<50)',
    rubricClarity: 'Clarity',
    rubricContext: 'Context',
    rubricConstraints: 'Constraints',
    rubricFormat: 'Format',
    rubricGoalFit: 'Goal Fit',

    promptLibrary: 'Prompt Library',
    librarySubtitle: 'Save your best prompts, add custom templates, filter by tag, and copy in one click.',
    searchPrompts: 'Search prompts...',
    addCustomPrompt: 'Add Custom Prompt',
    close: 'Close',
    promptTitle: 'Prompt Title',
    tagsLabel: 'Tags (comma-separated)',
    promptText: 'Prompt Text',
    savePrompt: 'Save Prompt',
    all: 'All',
    mySavedAndCustom: 'My Saved & Custom',
    starterPlaybook: 'Starter Playbook',
    copy: 'Copy',
    copied: 'Copied!',
    tryInSandbox: 'Try in Sandbox',
    noMatchingPrompts: 'No matching prompts',
    resetFilters: 'Reset filters',

    progressTitle: 'Your Progress & Achievements',
    achievementsBadges: 'Achievements & Badges',
    unlocked: 'Unlocked',
    locked: 'Locked',
    rankJourney: 'Rank Journey',
    awayFrom: 'XP away from',
    topRankReached: 'Top rank reached — keep sharpening your craft!',
    attempts: 'Attempts',
    bestScore: 'Best Score',
    skillBreakdown: '5-Skill Breakdown',
    bestScoresAllTracks: 'Best Scores Across All Tracks & Levels',
    clickCellToPractice: 'Click any cell to practice or improve your high score for that track level.',
    notTried: 'Not tried',
    attemptHistory: 'Attempt History',
    logged: 'logged',
    compareLatestTwo: 'Compare Latest 2',
    compareWithLatest: 'Compare with latest attempt',
    resetGuestProgress: 'Reset guest progress',
    clearLocalProgress: 'Clear local progress?',
    yesReset: 'Yes, reset',
    noScoredPrompts: 'No scored prompts found for this filter',
    startAChallenge: 'Start a challenge',
    pass: 'Pass',
    fail: 'Fail',
    scoreDifference: 'Score Difference:',
    pts: 'pts',
    attemptAOlder: 'Attempt A (Older)',
    attemptBNewer: 'Attempt B (Newer)',
    closeComparison: 'Close Comparison',
    fullPrompt: 'Full Prompt',
    coachFeedback: 'Coach Feedback',

    globalLeaderboard: 'Global Leaderboard',
    leaderboardSubtitle: 'Top prompt engineers ranked by XP',
    yourXp: 'Your XP:',
    loadingLeaderboard: 'Loading leaderboard...',
    noLeaderboardEntries: 'No leaderboard entries found yet.',
    signInToJoinLeaderboard: 'Sign in with Google to compete with engineering students across India and join the leaderboard.',

    accountSettings: 'Account & Settings',
    editProfile: 'Edit Profile',
    guestOnDevice: 'Guest on this device',
    preferences: 'Preferences',
    language: 'Language',
    appearance: 'Appearance',
    reduceGlass: 'Reduce glass effects',
    haptics: 'Haptics',
    dailyReminder: 'Daily reminder',
    installApp: 'Install app',
    dataBackup: 'Data & Backup',
    exportProgress: 'Export my progress',
    importProgress: 'Import progress',
    clearDataDevice: 'Clear data on this device',
    signOut: 'Sign out',
    leaveGuestMode: 'Leave guest mode',
    sendFeedback: 'Send feedback',
    privacyNote: 'Prompt Gym v2.4 · Privacy Note: Prompts you write are sent to the AI service to be judged. No API keys are stored in the browser.',
    cancel: 'Cancel',
    saveChanges: 'Save Changes',
    displayNameField: 'Display Name (2 to 24 characters)',
    shortBio: 'Short Bio',
    learningGoal: 'Learning Goal',
    uploadPhoto: 'Upload photo',
    removePhoto: 'Remove photo',
    pickPreset: 'Or pick a glass gradient preset',

    cloudAuth: 'Prompt Gym Cloud',
    syncTraining: 'Sync your prompt training',
    syncSubtitle: 'Continue your learning streak across all your devices and join the global prompt engineer leaderboard.',
    benefit1: 'Real-time cloud sync across all your devices',
    benefit2: 'Join the global XP leaderboard',
    benefit3: 'Safe, secure Google authentication',
    continueWithGoogle: 'Continue with Google',
    maybeLater: 'Maybe later, continue as guest',
    signedInSuccess: 'Signed in successfully!',
    progressSynced: 'Your progress and streak are now safely synced.',

    welcomeToGym: 'Welcome to Prompt Gym',
    stepOf: 'Step {current} of {total}',
    whatCallYou: 'What should we call you?',
    nameAppearDesc: 'Your display name will appear on your dashboard greeting, attempts, and certificates.',
    chooseAvatar: 'Choose your avatar',
    chooseAvatarDesc: 'Select an icon that represents your prompt engineering journey.',
    selectLearningGoal: 'Select your learning goal',
    goalDesc: 'Tailors prompt recommendations for your career level.',
    skipOnboarding: 'Skip onboarding',
    back: 'Back',
    continueBtn: 'Continue',
    startGym: 'Start Gym',

    shareAchievementModal: 'Share Achievement',
    score: 'Score',
    challengeCompleted: 'Challenge Completed',
    includePromptCheckbox: 'Include my prompt text in the share card',
    downloadCertificate: 'Download Certificate',
    shareAchievementBtn: 'Share Achievement',
    copiedToClipboard: 'Copied to Clipboard!',

    offlineNotice: 'You are currently offline. Prompt Gym is using offline fallback evaluation mode.',

    miniLesson: '60-Second Mini-Lesson',
    keyTakeaways: 'Key Takeaways',
    weakPrompt: 'Weak Prompt',
    strongPrompt: 'Stronger Prompt',
    whyItWorksMini: 'Why it works',
    gotIt: "Got it, let's practice",

    beginner: 'Beginner',
    student: 'Student',
    developer: 'Developer',
    teacher: 'Teacher',
    settings: 'Settings',
    themeAuto: 'Auto',
    themeLight: 'Light',
    themeDark: 'Dark',
    dataStorage: 'Data & Storage',
    exportData: 'Export my progress',
    importData: 'Import progress backup',
    clearDataOnDevice: 'Clear data on this device',
    signInWithGoogle: 'Sign in with Google',
    resetProgress: 'Reset progress',
    feedback: 'Send feedback',
    learningTracks: 'Learning Tracks',
    track: 'Track',
    passedCount: 'passed',
    l4Boss: 'L4 Boss',
    level: 'Level',
    sixtySecondLesson: '60s Lesson',
    sandbox: 'Sandbox',
    runningPrompt: 'Running prompt with Gemini...',
    sandboxPlaceholder: 'Write any prompt here to test how the AI model responds...',
    runInSandbox: 'Run in Sandbox',
  },
  te: {
    appName: 'ప్రాంప్ట్ జిమ్',
    tagline: 'ఆటలా ఆడుతూ AIతో మాట్లాడటం నేర్చుకోండి',
    navDashboard: 'డాష్‌బోర్డ్',
    navChallenge: 'ఛాలెంజ్',
    navLibrary: 'లైబ్రరీ',
    navProgress: 'పురోగతి',
    aiPromptAcademy: 'AI ప్రాంప్ట్ అకాడమీ',
    guestLearner: 'గెస్ట్ అభ్యాసకుడు',
    guestMode: 'గెస్ట్ మోడ్',
    guestDeviceNote: 'గెస్ట్‌గా ఆడుతున్నారు — పురోగతి ఈ పరికరంలో భద్రపరచబడుతుంది.',
    signInToSync: 'పరికరాలలో సింక్ చేయడానికి గూగుల్‌తో సైన్ ఇన్ చేయండి.',

    landingTitle: 'ప్రాంప్ట్ జిమ్',
    landingTagline: 'ఆటలా ఆడుతూ AIతో మాట్లాడటం నేర్చుకోండి',
    landingDescription: 'కళాశాల విద్యార్థులు మరియు ప్రారంభకుల కోసం రూపొందించిన చిన్న మిషన్లు, తక్షణ AI కోచింగ్ మరియు ప్రాక్టికల్ టెంప్లేట్లు.',
    startTraining: 'శిక్షణ ప్రారంభించండి',
    tryAsGuest: 'గెస్ట్‌గా ప్రయత్నించండి',
    whatYouGet: 'మీకు లభించేవి',
    feat1Title: '60 సెకన్ల మినీ పాఠాలు',
    feat1Desc: 'ప్రతి ట్రాక్‌కు ముందు శీఘ్ర పాఠాలు.',
    feat2Title: 'సిమ్యులేటెడ్ సవాళ్లు',
    feat2Desc: 'నిజ ప్రపంచ ప్రాంప్టింగ్‌కు సరిపోయే లక్ష్యాలతో సాధన చేయండి.',
    feat3Title: 'తక్షణ రూబ్రిక్ స్కోరింగ్',
    feat3Desc: 'సెకన్లలో ఒక AI జడ్జి మీ ప్రాంప్ట్‌ను స్కోర్ చేస్తుంది.',
    feat4Title: 'బహుభాషా కోచింగ్',
    feat4Desc: 'ఇంగ్లీష్, తెలుగు మరియు హిందీలలో సూచనలు మరియు ఫీడ్‌బ్యాక్.',

    dashboardTitle: 'ప్రాంప్ట్ జిమ్ డాష్‌బోర్డ్',
    dashboardSubtitle: 'మీ 5 ప్రాంప్టింగ్ నైపుణ్యాలు, రోజువారీ లక్ష్యాలను ట్రాక్ చేయండి మరియు మొత్తం 6 ట్రాక్‌లను నేర్చుకోండి.',
    trainingHome: 'ట్రైనింగ్ హోమ్',
    freeSandbox: 'ఫ్రీ సాండ్‌బాక్స్',
    totalXp: 'మొత్తం XP',
    streak: 'స్ట్రీక్',
    days: 'రోజులు',
    day: 'రోజు',
    currentLevel: 'ప్రస్తుత స్థాయి',
    maxRank: 'గరిష్ట ర్యాంక్',
    levelProgress: 'స్థాయి పురోగతి',
    continue: 'కొనసాగించు',
    recommendedNext: 'తదుపరి సిఫార్సు',
    dailyChallengeGoal: 'రోజువారీ ఛాలెంజ్ లక్ష్యం',
    target: 'లక్ష్యం:',
    perDay: '/రోజుకు',
    passed: 'ఉత్తీర్ణులయ్యారు',
    dailyGoalAchieved: '🎉 రోజువారీ లక్ష్యం సాధించబడింది!',
    completeMore: 'ఈ రోజు మరో {count} సవాలును పూర్తి చేయండి',
    weeklyActivity: 'వారపు కార్యకలాపం',
    weeklyActivitySubtitle: 'గత 7 రోజుల్లో ఉత్తీర్ణులైన సవాళ్లు',
    dailyChallenge: 'నేటి ఛాలెంజ్',
    startDailyChallenge: 'నేటి ఛాలెంజ్ ప్రారంభించు',
    skill: 'నైపుణ్యం',
    fiveSkillRadar: '5-నైపుణ్యాల ప్రాంప్ట్ రాడార్',
    radarSubtitle: 'అన్ని మూల్యాంకనం చేయబడిన ప్రయత్నాలలో మీ సగటు జడ్జి రూబ్రిక్ ప్రొఫైల్.',
    weakestFocus: 'మెరుగుపరచాల్సిన నైపుణ్యం:',
    noAttemptsYet: 'ఇంకా ఎలాంటి ప్రయత్నాలు లేవు',
    sixLearningTracks: '6 అభ్యాస ట్రాక్‌లు',
    tracksSubtitle: '60 సెకన్ల మినీ పాఠం చదవండి లేదా నేరుగా లెవల్ 1–4 మిషన్‌కు వెళ్లండి.',
    miniLessonBtn: '60సెం పాఠం',
    sandboxTitle: 'ఫ్రీ ప్రాంప్ట్ సాండ్‌బాక్స్',
    sandboxSubtitle: 'క్రింది బ్లాక్‌లను ఉపయోగించి ప్రాంప్ట్‌ను రూపొందించండి లేదా అతికించండి, ప్రత్యక్ష AI ప్రతిస్పందన మరియు చిట్కాల కోసం దాన్ని రన్ చేయండి.',
    clear: 'క్లియర్',
    aiResponse: 'AI ప్రతిస్పందన',
    promptStrength: 'ప్రాంప్ట్ బలం',
    coachTips: 'కోచ్ చిట్కాలు',

    selectTrack: 'ట్రాక్ ఎంచుకోండి',
    selectLevel: 'స్థాయి ఎంచుకోండి',
    timedMode: 'టైమ్డ్ మోడ్',
    timer: 'టైమర్',
    newChallenge: 'కొత్త ఛాలెంజ్',
    challengeGoal: 'ఛాలెంజ్ లక్ష్యం',
    rulesChecklist: 'నియమాల చెక్‌లిస్ట్',
    rulesChecked: 'తనిఖీ చేయబడింది',
    hint: 'సూచన',
    hideHint: 'సూచనను దాచు',
    loadWeakStarter: 'పోల్చడానికి ప్రాథమిక ప్రాంప్ట్ లోడ్ చేయండి',
    demoMode: 'డెమో మోడ్',
    yourPromptEditor: 'మీ ప్రాంప్ట్ ఎడిటర్',
    editorInstructions: 'టెంప్లేట్ జోడించడానికి ఏదైనా బ్లాక్ చిప్‌ను క్లిక్ చేయండి, బ్రాకెట్లను సవరించండి, ఆపై రన్ చేసి జడ్జ్ చేయండి.',
    editorPlaceholder: 'చెక్‌లిస్ట్‌లోని అన్ని నియమాలను పాటించే స్పష్టమైన, నిర్మాణాత్మక ప్రాంప్ట్‌ను వ్రాయండి...',
    runAndJudge: 'రన్ & జడ్జ్',
    runningEvaluation: 'రన్నర్ సమాధానం ఇస్తోంది మరియు జడ్జి మీ ప్రాంప్ట్‌ను స్కోర్ చేస్తోంది...',
    judgeWords: 'పదాల సంఖ్య',
    sentences: 'వాక్యాలు',
    lines: 'పంక్తులు',
    xpEarned: 'పొందిన XP',
    judgeFeedback: 'జడ్జి ఫీడ్‌బ్యాక్',
    nextTip: 'తదుపరి చిట్కా',
    explainScore: 'నా స్కోర్‌ను వివరించు (కోచ్):',
    generateCoachExplanation: 'కోచ్ వివరణ రూపొందించు',
    yourPrompt: 'మీ ప్రాంప్ట్',
    runnerOutput: 'రన్నర్ అవుట్‌పుట్ (మీ ప్రాంప్ట్)',
    coachImprovedPrompt: 'కోచ్ మెరుగుపరిచిన ప్రాంప్ట్',
    coachRunnerOutput: 'కోచ్ రన్నర్ అవుట్‌పుట్',
    whatChanged: 'ఏమి మారింది మరియు ఎందుకు',
    saveMyPrompt: 'నా ప్రాంప్ట్ సేవ్ చేయి',
    saveCoachPrompt: 'కోచ్ ప్రాంప్ట్ సేవ్ చేయి',
    saved: 'సేవ్ చేయబడింది',
    saving: 'సేవ్ అవుతోంది...',
    shareAchievement: 'విజయ కార్డును షేర్ చేయండి',
    scorePass: 'పాస్ (70+)',
    scoreClose: 'దగ్గరగా (50–69)',
    scoreNeedsWork: 'మరింత సాధన అవసరం (<50)',
    rubricClarity: 'స్పష్టత',
    rubricContext: 'సందర్భం',
    rubricConstraints: 'పరిమితులు',
    rubricFormat: 'ఫార్మాట్',
    rubricGoalFit: 'లక్ష్య అనుకూలత',

    promptLibrary: 'ప్రాంప్ట్ లైబ్రరీ',
    librarySubtitle: 'మీ ఉత్తమ ప్రాంప్ట్‌లను సేవ్ చేయండి, కస్టమ్ టెంప్లేట్‌లను జోడించండి, ట్యాగ్ ద్వారా ఫిల్టర్ చేయండి మరియు ఒక్క క్లిక్‌తో కాపీ చేయండి.',
    searchPrompts: 'ప్రాంప్ట్‌ల కోసం వెతకండి...',
    addCustomPrompt: 'కస్టమ్ ప్రాంప్ట్ జోడించు',
    close: 'మూసివేయి',
    promptTitle: 'ప్రాంప్ట్ శీర్షిక',
    tagsLabel: 'ట్యాగ్‌లు (కామాలతో విభజించండి)',
    promptText: 'ప్రాంప్ట్ పాఠ్యం',
    savePrompt: 'ప్రాంప్ట్ భద్రపరుచు',
    all: 'అన్నీ',
    mySavedAndCustom: 'నా సేవ్ చేసినవి & కస్టమ్',
    starterPlaybook: 'స్టార్టర్ ప్లేబుక్',
    copy: 'కాపీ',
    copied: 'కాపీ చేయబడింది!',
    tryInSandbox: 'సాండ్‌బాక్స్‌లో ప్రయత్నించండి',
    noMatchingPrompts: 'సరిపోలే ప్రాంప్ట్‌లు లేవు',
    resetFilters: 'ఫిల్టర్‌లను రీసెట్ చేయండి',

    progressTitle: 'మీ పురోగతి & సాధనలు',
    achievementsBadges: 'సాధనలు & బ్యాడ్జ్‌లు',
    unlocked: 'అన్‌లాక్ చేయబడింది',
    locked: 'లాక్ చేయబడింది',
    rankJourney: 'ర్యాంక్ ప్రయాణం',
    awayFrom: 'XP దూరంలో ఉంది',
    topRankReached: 'అత్యున్నత ర్యాంక్ చేరుకున్నారు — మీ నైపుణ్యాన్ని పదునుపెడుతూ ఉండండి!',
    attempts: 'ప్రయత్నాలు',
    bestScore: 'ఉత్తమ స్కోరు',
    skillBreakdown: '5-నైపుణ్యాల విభజన',
    bestScoresAllTracks: 'అన్ని ట్రాక్‌లు & స్థాయిలలో ఉత్తమ స్కోర్లు',
    clickCellToPractice: 'ఆ ట్రాక్ స్థాయి కోసం సాధన చేయడానికి లేదా మీ అధిక స్కోర్‌ను మెరుగుపరచడానికి ఏదైనా సెల్‌ను క్లిక్ చేయండి.',
    notTried: 'ప్రయత్నించలేదు',
    attemptHistory: 'ప్రయత్న చరిత్ర',
    logged: 'నమోదు చేయబడింది',
    compareLatestTwo: 'చివరి 2 ప్రయత్నాలను పోల్చండి',
    compareWithLatest: 'తాజా ప్రయత్నంతో పోల్చండి',
    resetGuestProgress: 'గెస్ట్ పురోగతిని రీసెట్ చేయండి',
    clearLocalProgress: 'స్థానిక పురోగతిని తొలగించాలా?',
    yesReset: 'అవును, రీసెట్ చేయి',
    noScoredPrompts: 'ఈ ఫిల్టర్ కోసం స్కోర్ చేయబడిన ప్రాంప్ట్‌లు కనుగొనబడలేదు',
    startAChallenge: 'ఛాలెంజ్ ప్రారంభించు',
    pass: 'పాస్',
    fail: 'ఫెయిల్',
    scoreDifference: 'స్కోరు తేడా:',
    pts: 'పాయింట్లు',
    attemptAOlder: 'ప్రయత్నం A (పాతది)',
    attemptBNewer: 'ప్రయత్నం B (కొత్తది)',
    closeComparison: 'పోలికను మూసివేయి',
    fullPrompt: 'పూర్తి ప్రాంప్ట్',
    coachFeedback: 'కోచ్ ఫీడ్‌బ్యాక్',

    globalLeaderboard: 'గ్లోబల్ లీడర్‌బోర్డ్',
    leaderboardSubtitle: 'XP ఆధారంగా అగ్ర ప్రాంప్ట్ ఇంజనీర్లు',
    yourXp: 'మీ XP:',
    loadingLeaderboard: 'లీడర్‌బోర్డ్ లోడ్ అవుతోంది...',
    noLeaderboardEntries: 'ఇంకా ఎలాంటి లీడర్‌బోర్డ్ ఎంట్రీలు లేవు.',
    signInToJoinLeaderboard: 'భారతదేశం అంతటా ఇంజనీరింగ్ విద్యార్థులతో పోటీ పడటానికి మరియు లీడర్‌బోర్డ్‌లో చేరడానికి గూగుల్‌తో సైన్ ఇన్ చేయండి.',

    accountSettings: 'ఖాతా & సెట్టింగ్‌లు',
    editProfile: 'ప్రొఫైల్ సవరించండి',
    guestOnDevice: 'ఈ పరికరంలో గెస్ట్',
    preferences: 'ప్రాధాన్యతలు',
    language: 'భాష',
    appearance: 'రూపం',
    reduceGlass: 'గ్లాస్ ఎఫెక్ట్‌లను తగ్గించండి',
    haptics: 'హాప్టిక్స్',
    dailyReminder: 'రోజువారీ రిమైండర్',
    installApp: 'యాప్‌ను ఇన్‌స్టాల్ చేయండి',
    dataBackup: 'డేటా & బ్యాకప్',
    exportProgress: 'నా పురోగతిని ఎగుమతి చేయి',
    importProgress: 'పురోగతిని దిగుమతి చేయి',
    clearDataDevice: 'ఈ పరికరంలోని డేటాను తొలగించండి',
    signOut: 'సైన్ అవుట్',
    leaveGuestMode: 'గెస్ట్ మోడ్ నుండి నిష్క్రమించండి',
    sendFeedback: 'అభిప్రాయాన్ని పంపండి',
    privacyNote: 'ప్రాంప్ట్ జిమ్ v2.4 · గోప్యతా గమనిక: మీరు వ్రాసే ప్రాంప్ట్‌లు మూల్యాంకనం కోసం AI సేవకు పంపబడతాయి. బ్రౌజర్‌లో ఎలాంటి API కీలు నిల్వ చేయబడవు.',
    cancel: 'రద్దు చేయి',
    saveChanges: 'మార్పులను సేవ్ చేయి',
    displayNameField: 'ప్రదర్శన పేరు (2 నుండి 24 అక్షరాలు)',
    shortBio: 'సంక్షిప్త పరిచయం',
    learningGoal: 'అభ్యాస లక్ష్యం',
    uploadPhoto: 'ఫోటో అప్‌లోడ్ చేయి',
    removePhoto: 'ఫోటో తొలగించు',
    pickPreset: 'లేదా గ్లాస్ గ్రేడియంట్ ప్రీసెట్‌ను ఎంచుకోండి',

    cloudAuth: 'ప్రాంప్ట్ జిమ్ క్లౌడ్',
    syncTraining: 'మీ ప్రాంప్ట్ శిక్షణను సింక్ చేయండి',
    syncSubtitle: 'మీ అన్ని పరికరాలలో మీ లెర్నింగ్ స్ట్రీక్‌ను కొనసాగించండి మరియు గ్లోబల్ లీడర్‌బోర్డ్‌లో చేరండి.',
    benefit1: 'మీ అన్ని పరికరాలలో రియల్-టైమ్ క్లౌడ్ సింక్',
    benefit2: 'గ్లోబల్ XP లీడర్‌బోర్డ్‌లో చేరండి',
    benefit3: 'సురక్షితమైన గూగుల్ ప్రమాణీకరణ',
    continueWithGoogle: 'గూగుల్‌తో కొనసాగించండి',
    maybeLater: 'తరువాత చూద్దాం, గెస్ట్‌గా కొనసాగించు',
    signedInSuccess: 'విజయవంతంగా సైన్ ఇన్ అయ్యారు!',
    progressSynced: 'మీ పురోగతి మరియు స్ట్రీక్ ఇప్పుడు సురక్షితంగా సింక్ చేయబడ్డాయి.',

    welcomeToGym: 'ప్రాంప్ట్ జిమ్‌కు స్వాగతం',
    stepOf: 'దశ {current} / {total}',
    whatCallYou: 'మిమ్మల్ని ఏమని పిలవాలి?',
    nameAppearDesc: 'మీ ప్రదర్శన పేరు మీ డాష్‌బోర్డ్ గ్రీటింగ్, ప్రయత్నాలు మరియు సర్టిఫికెట్లలో కనిపిస్తుంది.',
    chooseAvatar: 'మీ అవతార్‌ను ఎంచుకోండి',
    chooseAvatarDesc: 'మీ ప్రాంప్ట్ ఇంజనీరింగ్ ప్రయాణాన్ని సూచించే చిహ్నాన్ని ఎంచుకోండి.',
    selectLearningGoal: 'మీ అభ్యాస లక్ష్యాన్ని ఎంచుకోండి',
    goalDesc: 'మీ కెరీర్ స్థాయికి అనుగుణంగా ప్రాంప్ట్ సిఫార్సులను అందిస్తుంది.',
    skipOnboarding: 'ఆన్‌బోర్డింగ్‌ను దాటవేయి',
    back: 'వెనుకకు',
    continueBtn: 'కొనసాగించు',
    startGym: 'జిమ్ ప్రారంభించు',

    shareAchievementModal: 'విజయాన్ని షేర్ చేయండి',
    score: 'స్కోరు',
    challengeCompleted: 'ఛాలెంజ్ పూర్తయింది',
    includePromptCheckbox: 'షేర్ కార్డులో నా ప్రాంప్ట్ పాఠ్యాన్ని చేర్చండి',
    downloadCertificate: 'సర్టిఫికెట్ డౌన్‌లోడ్ చేయండి',
    shareAchievementBtn: 'విజయాన్ని షేర్ చేయండి',
    copiedToClipboard: 'క్లిప్‌బోర్డ్‌కి కాపీ చేయబడింది!',

    offlineNotice: 'మీరు ప్రస్తుతం ఆఫ్‌లైన్‌లో ఉన్నారు. ప్రాంప్ట్ జిమ్ ఆఫ్‌లైన్ మూల్యాంకన మోడ్‌ను ఉపయోగిస్తోంది.',

    miniLesson: '60 సెకన్ల మినీ పాఠం',
    keyTakeaways: 'ముఖ్యమైన అంశాలు',
    weakPrompt: 'బలహీనమైన ప్రాంప్ట్',
    strongPrompt: 'బలమైన ప్రాంప్ట్',
    whyItWorksMini: 'ఇది ఎందుకు పనిచేస్తుంది',
    gotIt: 'అర్థమైంది, సాధన చేద్దాం',

    beginner: 'ప్రారంభకుడు',
    student: 'విద్యార్థి',
    developer: 'డెవలపర్',
    teacher: 'ఉపాధ్యాయుడు',
    settings: 'సెట్టింగ్‌లు',
    themeAuto: 'ఆటో',
    themeLight: 'లైట్',
    themeDark: 'డార్క్',
    dataStorage: 'డేటా & నిల్వ',
    exportData: 'పురోగతిని ఎగుమతి చేయండి',
    importData: 'బ్యాకప్‌ను దిగుమతి చేయండి',
    clearDataOnDevice: 'ఈ పరికరంలో డేటాను క్లియర్ చేయండి',
    signInWithGoogle: 'Googleతో సైన్ ఇన్ చేయండి',
    resetProgress: 'పురోగతిని రీసెట్ చేయండి',
    feedback: 'అభిప్రాయాన్ని పంపండి',
    learningTracks: 'లెర్నింగ్ ట్రాక్‌లు',
    track: 'ట్రాక్',
    passedCount: 'పూర్తయింది',
    l4Boss: 'L4 బాస్',
    level: 'స్థాయి',
    sixtySecondLesson: '60సె పాఠం',
    sandbox: 'శాండ్‌బాక్స్',
    runningPrompt: 'జెమినితో ప్రాంప్ట్ నడుస్తోంది...',
    sandboxPlaceholder: 'AI మోడల్ ఎలా స్పందిస్తుందో పరీక్షించడానికి ఇక్కడ ఏదైనా ప్రాంప్ట్ రాయండి...',
    runInSandbox: 'శాండ్‌బాక్స్‌లో అమలు చేయండి',
  },
  hi: {
    appName: 'प्रॉम्प्ट जिम',
    tagline: 'गेम खेलकर AI से बात करना सीखें',
    navDashboard: 'डैशबोर्ड',
    navChallenge: 'चुनौती',
    navLibrary: 'लाइब्रेरी',
    navProgress: 'प्रगति',
    aiPromptAcademy: 'AI प्रॉम्प्ट एकेडमी',
    guestLearner: 'अतिथि शिक्षार्थी',
    guestMode: 'गेस्ट मोड',
    guestDeviceNote: 'गेस्ट के रूप में खेल रहे हैं — प्रगति इस डिवाइस पर सहेजी गई है।',
    signInToSync: 'डिवाइसों के बीच सिंक करने के लिए गूगल से साइन इन करें।',

    landingTitle: 'प्रॉम्प्ट जिम',
    landingTagline: 'गेम खेलकर AI से बात करना सीखें',
    landingDescription: 'कॉलेज के छात्रों और शुरुआती लोगों के लिए छोटे मिशन, त्वरित AI कोचिंग और व्यावहारिक टेम्पलेट।',
    startTraining: 'ट्रेनिंग शुरू करें',
    tryAsGuest: 'गेस्ट के रूप में आज़माएं',
    whatYouGet: 'आपको क्या मिलता है',
    feat1Title: '60-सेकंड के मिनी पाठ',
    feat1Desc: 'प्रत्येक ट्रैक से पहले त्वरित पाठ।',
    feat2Title: 'सिम्युलेटेड चुनौतियाँ',
    feat2Desc: 'वास्तविक दुनिया के प्रॉम्प्टिंग से मेल खाने वाले लक्ष्यों के साथ अभ्यास करें।',
    feat3Title: 'त्वरित रूब्रिक स्कोरिंग',
    feat3Desc: 'एक AI जज सेकंडों में आपके प्रॉम्प्ट का मूल्यांकन करता है।',
    feat4Title: 'बहुभाषी कोचिंग',
    feat4Desc: 'अंग्रेजी, तेलुगु और हिंदी में संकेत और फीडबैक।',

    dashboardTitle: 'प्रॉम्प्ट जिम डैशबोर्ड',
    dashboardSubtitle: 'अपने 5 प्रॉम्प्टिंग कौशल, दैनिक लक्ष्यों को ट्रैक करें और सभी 6 ट्रैक में महारत हासिल करें।',
    trainingHome: 'ट्रेनिंग होम',
    freeSandbox: 'फ्री सैंडबॉक्स',
    totalXp: 'कुल XP',
    streak: 'लगातार दिन',
    days: 'दिन',
    day: 'दिन',
    currentLevel: 'वर्तमान स्तर',
    maxRank: 'अधिकतम रैंक',
    levelProgress: 'स्तर की प्रगति',
    continue: 'जारी रखें',
    recommendedNext: 'अनुशंसित अगला',
    dailyChallengeGoal: 'दैनिक चुनौती लक्ष्य',
    target: 'लक्ष्य:',
    perDay: '/दिन',
    passed: 'पास',
    dailyGoalAchieved: '🎉 दैनिक लक्ष्य पूरा हुआ!',
    completeMore: 'आज {count} और चुनौती पूरी करें',
    weeklyActivity: 'साप्ताहिक गतिविधि',
    weeklyActivitySubtitle: 'पिछले 7 दिनों में पूरी की गई चुनौतियाँ',
    dailyChallenge: 'दैनिक चुनौती',
    startDailyChallenge: 'दैनिक चुनौती शुरू करें',
    skill: 'कौशल',
    fiveSkillRadar: '5-कौशल प्रॉम्प्ट रडार',
    radarSubtitle: 'सभी मूल्यांकित प्रयासों में आपकी औसत जज रूब्रिक प्रोफ़ाइल।',
    weakestFocus: 'सुधार की आवश्यकता:',
    noAttemptsYet: 'अभी तक कोई प्रयास नहीं',
    sixLearningTracks: '6 शिक्षण ट्रैक',
    tracksSubtitle: '60-सेकंड का मिनी पाठ पढ़ें या सीधे किसी लेवल 1–4 मिशन पर जाएं।',
    miniLessonBtn: '60s पाठ',
    sandboxTitle: 'फ्री प्रॉम्प्ट सैंडबॉक्स',
    sandboxSubtitle: 'नीचे दिए गए ब्लॉक्स का उपयोग करके प्रॉम्प्ट बनाएं या चिपकाएं, फिर लाइव AI उत्तर और सुझावों के लिए इसे चलाएं।',
    clear: 'साफ़ करें',
    aiResponse: 'AI उत्तर',
    promptStrength: 'प्रॉम्प्ट की शक्ति',
    coachTips: 'कोच के सुझाव',

    selectTrack: 'ट्रैक चुनें',
    selectLevel: 'स्तर चुनें',
    timedMode: 'समयबद्ध मोड',
    timer: 'टाइमर',
    newChallenge: 'नई चुनौती',
    challengeGoal: 'चुनौती का लक्ष्य',
    rulesChecklist: 'नियमों की चेकलिस्ट',
    rulesChecked: 'चेक किया गया',
    hint: 'संकेत',
    hideHint: 'संकेत छिपाएं',
    loadWeakStarter: 'तुलना के लिए शुरुआती प्रॉम्प्ट लोड करें',
    demoMode: 'डेमो मोड',
    yourPromptEditor: 'आपका प्रॉम्प्ट एडिटर',
    editorInstructions: 'टेम्पलेट डालने के लिए किसी भी ब्लॉक चिप पर क्लिक करें, ब्रैकेट्स संपादित करें, फिर रन और जज करें।',
    editorPlaceholder: 'एक स्पष्ट, संरचित प्रॉम्प्ट लिखें जो चेकलिस्ट के सभी नियमों को पूरा करता हो...',
    runAndJudge: 'रन और जज करें',
    runningEvaluation: 'रनर उत्तर दे रहा है और जज आपके प्रॉम्प्ट का मूल्यांकन कर रहा है...',
    judgeWords: 'शब्द',
    sentences: 'वाक्य',
    lines: 'पंक्तियाँ',
    xpEarned: 'अर्जित XP',
    judgeFeedback: 'जज की प्रतिक्रिया',
    nextTip: 'अगला सुझाव',
    explainScore: 'मेरा स्कोर समझाएं (कोच):',
    generateCoachExplanation: 'कोच व्याख्या उत्पन्न करें',
    yourPrompt: 'आपका प्रॉम्प्ट',
    runnerOutput: 'रनर आउटपुट (आपका प्रॉम्प्ट)',
    coachImprovedPrompt: 'कोच का सुधरा हुआ प्रॉम्प्ट',
    coachRunnerOutput: 'कोच रनर आउटपुट',
    whatChanged: 'क्या बदला और क्यों',
    saveMyPrompt: 'मेरा प्रॉम्प्ट सहेजें',
    saveCoachPrompt: 'कोच प्रॉम्प्ट सहेजें',
    saved: 'सहेजा गया',
    saving: 'सहेजा जा रहा है...',
    shareAchievement: 'उपलब्धि कार्ड साझा करें',
    scorePass: 'पास (70+)',
    scoreClose: 'करीब (50–69)',
    scoreNeedsWork: 'और सुधार चाहिए (<50)',
    rubricClarity: 'स्पष्टता',
    rubricContext: 'संदर्भ',
    rubricConstraints: 'सीमाएं',
    rubricFormat: 'प्रारूप',
    rubricGoalFit: 'लक्ष्य उपयुक्तता',

    promptLibrary: 'प्रॉम्प्ट लाइब्रेरी',
    librarySubtitle: 'अपने सर्वश्रेष्ठ प्रॉम्प्ट सहेजें, कस्टम टेम्पलेट जोड़ें, टैग द्वारा फ़िल्टर करें और एक क्लिक में कॉपी करें।',
    searchPrompts: 'प्रॉम्प्ट खोजें...',
    addCustomPrompt: 'कस्टम प्रॉम्प्ट जोड़ें',
    close: 'बंद करें',
    promptTitle: 'प्रॉम्प्ट शीर्षक',
    tagsLabel: 'टैग (अल्पविराम से अलग)',
    promptText: 'प्रॉम्प्ट टेक्स्ट',
    savePrompt: 'प्रॉम्प्ट सहेजें',
    all: 'सभी',
    mySavedAndCustom: 'मेरे सहेजे गए और कस्टम',
    starterPlaybook: 'शुरुआती प्लेबुक',
    copy: 'कॉपी',
    copied: 'कॉपी हो गया!',
    tryInSandbox: 'सैंडबॉक्स में आज़माएं',
    noMatchingPrompts: 'कोई मेल खाता प्रॉम्प्ट नहीं',
    resetFilters: 'फ़िल्टर रीसेट करें',

    progressTitle: 'आपकी प्रगति और उपलब्धियां',
    achievementsBadges: 'उपलब्धियां और बैज',
    unlocked: 'अनलॉक किया गया',
    locked: 'लॉक किया गया',
    rankJourney: 'रैंक यात्रा',
    awayFrom: 'XP दूर है',
    topRankReached: 'शीर्ष रैंक प्राप्त — अपना अभ्यास जारी रखें!',
    attempts: 'प्रयास',
    bestScore: 'सर्वश्रेष्ठ स्कोर',
    skillBreakdown: '5-कौशल विभाजन',
    bestScoresAllTracks: 'सभी ट्रैक और स्तरों में सर्वश्रेष्ठ स्कोर',
    clickCellToPractice: 'उस ट्रैक स्तर के लिए अभ्यास करने या अपना स्कोर सुधारने के लिए किसी भी सेल पर क्लिक करें।',
    notTried: 'प्रयास नहीं किया',
    attemptHistory: 'प्रयास इतिहास',
    logged: 'दर्ज',
    compareLatestTwo: 'नवीनतम 2 की तुलना करें',
    compareWithLatest: 'नवीनतम प्रयास से तुलना करें',
    resetGuestProgress: 'गेस्ट प्रगति रीसेट करें',
    clearLocalProgress: 'स्थानीय प्रगति साफ़ करें?',
    yesReset: 'हाँ, रीसेट करें',
    noScoredPrompts: 'इस फ़िल्टर के लिए कोई प्रॉम्प्ट नहीं मिला',
    startAChallenge: 'चुनौती शुरू करें',
    pass: 'पास',
    fail: 'फ़ेल',
    scoreDifference: 'स्कोर अंतर:',
    pts: 'अंक',
    attemptAOlder: 'प्रयास A (पुराना)',
    attemptBNewer: 'प्रयास B (नया)',
    closeComparison: 'तुलना बंद करें',
    fullPrompt: 'पूरा प्रॉम्प्ट',
    coachFeedback: 'कोच की प्रतिक्रिया',

    globalLeaderboard: 'ग्लोबल लीडरबोर्ड',
    leaderboardSubtitle: 'XP द्वारा रैंक किए गए शीर्ष प्रॉम्प्ट इंजीनियर्स',
    yourXp: 'आपका XP:',
    loadingLeaderboard: 'लीडरबोर्ड लोड हो रहा है...',
    noLeaderboardEntries: 'अभी तक कोई लीडरबोर्ड प्रविष्टि नहीं मिली।',
    signInToJoinLeaderboard: 'पूरे भारत में इंजीनियरिंग छात्रों के साथ प्रतिस्पर्धा करने और लीडरबोर्ड में शामिल होने के लिए गूगल से साइन इन करें।',

    accountSettings: 'खाता और सेटिंग्स',
    editProfile: 'प्रोफ़ाइल संपादित करें',
    guestOnDevice: 'इस डिवाइस पर गेस्ट',
    preferences: 'प्राथमिकताएं',
    language: 'भाषा',
    appearance: 'थीम',
    reduceGlass: 'ग्लास प्रभाव कम करें',
    haptics: 'हैप्टिक्स',
    dailyReminder: 'दैनिक अनुस्मारक',
    installApp: 'ऐप इंस्टॉल करें',
    dataBackup: 'डेटा और बैकअप',
    exportProgress: 'मेरी प्रगति निर्यात करें',
    importProgress: 'प्रगति आयात करें',
    clearDataDevice: 'इस डिवाइस का डेटा साफ़ करें',
    signOut: 'साइन आउट',
    leaveGuestMode: 'गेस्ट मोड छोड़ें',
    sendFeedback: 'प्रतिक्रिया भेजें',
    privacyNote: 'प्रॉम्प्ट जिम v2.4 · गोपनीयता नोट: आपके द्वारा लिखे गए प्रॉम्प्ट मूल्यांकन के लिए AI सेवा को भेजे जाते हैं। ब्राउज़र में कोई API कुंजी संग्रहीत नहीं है।',
    cancel: 'रद्द करें',
    saveChanges: 'परिवर्तन सहेजें',
    displayNameField: 'प्रदर्शित नाम (2 से 24 वर्ण)',
    shortBio: 'संक्षिप्त बायो',
    learningGoal: 'सीखने का लक्ष्य',
    uploadPhoto: 'फ़ोटो अपलोड करें',
    removePhoto: 'फ़ोटो हटाएं',
    pickPreset: 'या ग्लास ग्रेडिएंट प्रीसेट चुनें',

    cloudAuth: 'प्रॉम्प्ट जिम क्लाउड',
    syncTraining: 'अपनी प्रॉम्प्ट ट्रेनिंग सिंक करें',
    syncSubtitle: 'अपने सभी डिवाइसों पर अपनी स्ट्रीक जारी रखें और वैश्विक लीडरबोर्ड में शामिल हों।',
    benefit1: 'आपके सभी डिवाइसों पर रीयल-टाइम क्लाउड सिंक',
    benefit2: 'वैश्विक XP लीडरबोर्ड में शामिल हों',
    benefit3: 'सुरक्षित गूगल प्रमाणीकरण',
    continueWithGoogle: 'गूगल के साथ जारी रखें',
    maybeLater: 'बाद में, गेस्ट के रूप में जारी रखें',
    signedInSuccess: 'सफलतापूर्वक साइन इन हुआ!',
    progressSynced: 'आपकी प्रगति और स्ट्रीक अब सुरक्षित रूप से सिंक हो गई हैं।',

    welcomeToGym: 'प्रॉम्प्ट जिम में आपका स्वागत है',
    stepOf: 'चरण {current} का {total}',
    whatCallYou: 'हम आपको क्या कहकर बुलाएं?',
    nameAppearDesc: 'आपका प्रदर्शित नाम आपके डैशबोर्ड ग्रीटिंग, प्रयासों और प्रमाणपत्रों पर दिखाई देगा।',
    chooseAvatar: 'अपना अवतार चुनें',
    chooseAvatarDesc: 'एक आइकन चुनें जो आपकी प्रॉम्प्ट इंजीनियरिंग यात्रा का प्रतिनिधित्व करता है।',
    selectLearningGoal: 'अपना सीखने का लक्ष्य चुनें',
    goalDesc: 'आपके करियर स्तर के लिए प्रॉम्प्ट अनुशंसाओं को अनुकूलित करता है।',
    skipOnboarding: 'ऑनबोर्डिंग छोड़ें',
    back: 'वापस',
    continueBtn: 'जारी रखें',
    startGym: 'जिम शुरू करें',

    shareAchievementModal: 'उपलब्धि साझा करें',
    score: 'स्कोर',
    challengeCompleted: 'चुनौती पूरी हुई',
    includePromptCheckbox: 'शेयर कार्ड में मेरा प्रॉम्प्ट टेक्स्ट शामिल करें',
    downloadCertificate: 'प्रमाणपत्र डाउनलोड करें',
    shareAchievementBtn: 'उपलब्धि साझा करें',
    copiedToClipboard: 'क्लिपबोर्ड पर कॉपी किया गया!',

    offlineNotice: 'आप वर्तमान में ऑफ़लाइन हैं। प्रॉम्प्ट जिम ऑफ़लाइन मूल्यांकन मोड का उपयोग कर रहा है।',

    miniLesson: '60-सेकंड का मिनी पाठ',
    keyTakeaways: 'मुख्य बातें',
    weakPrompt: 'कमज़ोर प्रॉम्प्ट',
    strongPrompt: 'मजबूत प्रॉम्प्ट',
    whyItWorksMini: 'यह क्यों काम करता है',
    gotIt: 'समझ गया, अभ्यास शुरू करें',

    beginner: 'शुरुआती',
    student: 'छात्र',
    developer: 'डेवलपर',
    teacher: 'शिक्षक',
    settings: 'सेटिंग्स',
    themeAuto: 'ऑटो',
    themeLight: 'लाइट',
    themeDark: 'डार्क',
    dataStorage: 'डेटा और स्टोरेज',
    exportData: 'मेरी प्रगति निर्यात करें',
    importData: 'प्रगति बैकअप आयात करें',
    clearDataOnDevice: 'इस डिवाइस पर डेटा साफ़ करें',
    signInWithGoogle: 'Google से साइन इन करें',
    resetProgress: 'प्रगति रीसेट करें',
    feedback: 'प्रतिक्रिया भेजें',
    learningTracks: 'लर्निंग ट्रैक्स',
    track: 'ट्रैक',
    passedCount: 'पास',
    l4Boss: 'L4 बॉस',
    level: 'स्तर',
    sixtySecondLesson: '60सेकंड पाठ',
    sandbox: 'सैंडबॉक्स',
    runningPrompt: 'जेमिनी के साथ प्रॉम्प्ट चल रहा है...',
    sandboxPlaceholder: 'एआई मॉडल कैसे प्रतिक्रिया देता है यह जांचने के लिए यहां कोई भी प्रॉम्प्ट लिखें...',
    runInSandbox: 'सैंडबॉक्स में चलाएं',
  },
};

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; scriptName: string }[] = [
  { code: 'en', label: 'English', scriptName: 'English' },
  { code: 'te', label: 'Telugu', scriptName: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', scriptName: 'हिन्दी' },
];

export function getTranslation(
  lang: LanguageCode,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = DICTIONARIES[lang] || DICTIONARIES.en;
  let text = dict[key];

  if (!text) {
    console.warn(`[i18n] Missing "${lang}" translation for key: "${String(key)}"`);
    text = DICTIONARIES.en[key] || String(key);
  }

  if (params) {
    Object.entries(params).forEach(([paramKey, paramValue]) => {
      text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
    });
  }

  return text;
}

export function formatDate(isoDate: string, lang: LanguageCode): string {
  try {
    const locale = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function formatNumber(num: number, lang: LanguageCode): string {
  try {
    const locale = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    return new Intl.NumberFormat(locale).format(num);
  } catch {
    return String(num);
  }
}
