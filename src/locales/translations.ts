export type Language = 'en' | 'hi';

export interface TranslationStrings {
  brand: string;
  tagline: string;
  nav: {
    courses: string;
    paths: string;
    practice: string;
    tools: string;
    resources: string;
    leaderboard: string;
    dashboard: string;
    admin: string;
    signIn: string;
    startLearning: string;
    signOut: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    simBadge: string;
  };
  sections: {
    featuredCourses: string;
    featuredCoursesSub: string;
    terminalPreview: string;
    terminalPreviewSub: string;
    practicalLabs: string;
    careerPaths: string;
    toolsOverview: string;
    dailyChallenge: string;
    leaderboardPreview: string;
    benefits: string;
    faq: string;
    ctaHeadline: string;
    ctaSubtitle: string;
  };
  dashboard: {
    welcome: string;
    totalXp: string;
    currentRank: string;
    globalPosition: string;
    dailyStreak: string;
    completedLessons: string;
    completedLabs: string;
    solvedCtf: string;
    quizAccuracy: string;
    continueLearning: string;
    recentActivity: string;
    weeklyActivity: string;
    onboardingTitle: string;
    onboardingDesc: string;
  };
  common: {
    searchPlaceholder: string;
    all: string;
    beginner: string;
    intermediate: string;
    advanced: string;
    freeForever: string;
    hindiFallbackNotice: string;
    simulatedWarning: string;
    copy: string;
    copied: string;
    reset: string;
    submit: string;
    loading: string;
    signInToSave: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  en: {
    brand: 'Cybersmart India',
    tagline: 'Learn. Practice. Secure.',
    nav: {
      courses: 'Courses',
      paths: 'Paths',
      practice: 'Practice',
      tools: 'Tools',
      resources: 'Resources',
      leaderboard: 'Leaderboard',
      dashboard: 'Dashboard',
      admin: 'Admin',
      signIn: 'Sign In',
      startLearning: 'Start Learning',
      signOut: 'Sign Out',
    },
    hero: {
      eyebrow: 'Free Hands-On Cybersecurity Education for India',
      headline: 'Master Cybersecurity. Start for Free.',
      subtitle:
        'Build practical security skills directly in your browser. Study structured courses in English and Hindi, practice on a simulated Linux terminal, run Python security scripts, investigate SOC alerts, and use 32 local utility tools — completely free.',
      primaryCta: 'Start Learning',
      secondaryCta: 'Explore Courses',
      simBadge: '100% Free · Browser Simulations · English & हिन्दी',
    },
    sections: {
      featuredCourses: 'Structured Cybersecurity Courses',
      featuredCoursesSub: 'Original, practical lessons with code examples, knowledge checks, and Hindi summaries.',
      terminalPreview: 'Interactive Linux Terminal Preview',
      terminalPreviewSub: 'Try real commands right here in our browser-based Virtual File System simulator (not a real server shell).',
      practicalLabs: 'Hands-On Practice Arena',
      careerPaths: 'Career Learning Paths',
      toolsOverview: '32 Browser-Local Security Tools',
      dailyChallenge: 'Daily Cybersecurity Challenge',
      leaderboardPreview: 'Community Leaderboard',
      benefits: 'Built for Indian Students. Zero Paywalls.',
      faq: 'Frequently Asked Questions',
      ctaHeadline: 'Ready to build real cybersecurity skills?',
      ctaSubtitle: 'Start practicing Linux, networking, Python, SOC triage, and digital forensics today — no credit card, no subscriptions.',
    },
    dashboard: {
      welcome: 'Welcome back',
      totalXp: 'Total XP',
      currentRank: 'Current Rank',
      globalPosition: 'Leaderboard Rank',
      dailyStreak: 'Daily Streak',
      completedLessons: 'Lessons Completed',
      completedLabs: 'Labs Completed',
      solvedCtf: 'CTFs Solved',
      quizAccuracy: 'Quiz Accuracy',
      continueLearning: 'Continue Learning',
      recentActivity: 'Recent Verified Activity',
      weeklyActivity: 'Weekly Learning Activity',
      onboardingTitle: 'Start your cybersecurity journey',
      onboardingDesc: 'Enroll in Cybersecurity Fundamentals, complete your first Linux mission, or attempt today’s 5-question Daily Quiz to earn your first XP.',
    },
    common: {
      searchPlaceholder: 'Search courses, labs, tools, terms...',
      all: 'All',
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      freeForever: 'Free Forever',
      hindiFallbackNotice: 'Showing English technical content alongside Hindi summary where full translation is pending.',
      simulatedWarning: 'Educational Simulator — Runs safely inside your browser; not connected to real external targets or OS shells.',
      copy: 'Copy',
      copied: 'Copied',
      reset: 'Reset',
      submit: 'Submit',
      loading: 'Loading...',
      signInToSave: 'Sign in with Google to save progress, earn verified XP, appear on the leaderboard, and issue certificates.',
    },
  },
  hi: {
    brand: 'साइबरस्मार्ट इंडिया',
    tagline: 'सीखें। अभ्यास करें। सुरक्षित रहें।',
    nav: {
      courses: 'कोर्स',
      paths: 'करियर पाथ',
      practice: 'प्रैक्टिस लैब',
      tools: 'टूल्स',
      resources: 'संसाधन',
      leaderboard: 'लीडरबोर्ड',
      dashboard: 'डैशबोर्ड',
      admin: 'एडमिन',
      signIn: 'साइन इन',
      startLearning: 'सीखना शुरू करें',
      signOut: 'साइन आउट',
    },
    hero: {
      eyebrow: 'भारत के छात्रों के लिए निःशुल्क साइबर सुरक्षा शिक्षा',
      headline: 'साइबर सुरक्षा सीखें। निःशुल्क शुरुआत करें।',
      subtitle:
        'सीधे अपने ब्राउज़र में व्यावहारिक साइबर सुरक्षा कौशल सीखें। हिंदी और अंग्रेज़ी में संरचित कोर्स पढ़ें, सिम्युलेटेड लिनक्स टर्मिनल का अभ्यास करें, पायथन स्क्रिप्ट चलाएं, SOC अलर्ट की जांच करें और 32 लोकल सिक्योरिटी टूल्स का उपयोग करें — पूरी तरह मुफ़्त।',
      primaryCta: 'सीखना शुरू करें',
      secondaryCta: 'कोर्स देखें',
      simBadge: '100% निःशुल्क · ब्राउज़र सिम्युलेशन · English & हिन्दी',
    },
    sections: {
      featuredCourses: 'संरचित साइबर सुरक्षा कोर्स',
      featuredCoursesSub: 'मौलिक पाठ, कोड उदाहरण, क्विज़ और हिंदी सारांश के साथ।',
      terminalPreview: 'इंटरैक्टिव लिनक्स टर्मिनल प्रीव्यू',
      terminalPreviewSub: 'हमारे सुरक्षित ब्राउज़र वर्चुअल फाइल सिस्टम सिम्युलेटर में सीधे कमांड चलाकर देखें।',
      practicalLabs: 'प्रैक्टिकल अभ्यास क्षेत्र',
      careerPaths: 'करियर लर्निंग पाथ्स',
      toolsOverview: '32 ब्राउज़र-आधारित सिक्योरिटी टूल्स',
      dailyChallenge: 'दैनिक साइबर सुरक्षा चुनौती',
      leaderboardPreview: 'कम्युनिटी लीडरबोर्ड',
      benefits: 'भारतीय छात्रों के लिए निर्मित। कोई शुल्क नहीं।',
      faq: 'अक्सर पूछे जाने वाले प्रश्न',
      ctaHeadline: 'क्या आप व्यावहारिक साइबर सुरक्षा सीखने के लिए तैयार हैं?',
      ctaSubtitle: 'आज ही लिनक्स, नेटवर्किंग, पायथन, SOC और डिजिटल फॉरेंसिक्स का अभ्यास शुरू करें — बिना किसी सब्सक्रिप्शन के।',
    },
    dashboard: {
      welcome: 'वापसी पर स्वागत है',
      totalXp: 'कुल XP',
      currentRank: 'वर्तमान रैंक',
      globalPosition: 'लीडरबोर्ड स्थान',
      dailyStreak: 'दैनिक स्ट्रीक',
      completedLessons: 'पूर्ण पाठ',
      completedLabs: 'पूर्ण लैब्स',
      solvedCtf: 'हल किए गए CTF',
      quizAccuracy: 'क्विज़ सटीकता',
      continueLearning: 'सीखना जारी रखें',
      recentActivity: 'हाल की गतिविधियाँ',
      weeklyActivity: 'साप्ताहिक सीखने की गतिविधि',
      onboardingTitle: 'अपनी साइबर सुरक्षा यात्रा शुरू करें',
      onboardingDesc: 'Cybersecurity Fundamentals में नामांकन करें, अपना पहला Linux मिशन पूरा करें, या आज की दैनिक क्विज़ हल करके XP अर्जित करें।',
    },
    common: {
      searchPlaceholder: 'कोर्स, लैब, टूल्स, शब्दावली खोजें...',
      all: 'सभी',
      beginner: 'शुरुआती',
      intermediate: 'मध्यम',
      advanced: 'उन्नत',
      freeForever: 'हमेशा निःशुल्क',
      hindiFallbackNotice: 'जहाँ पूर्ण हिंदी अनुवाद उपलब्ध नहीं है, वहाँ हिंदी सारांश के साथ अंग्रेज़ी तकनीकी पाठ दिखाया गया है।',
      simulatedWarning: 'शैक्षिक सिम्युलेटर — आपके ब्राउज़र में सुरक्षित रूप से चलता है; किसी वास्तविक बाहरी सिस्टम से जुड़ा नहीं है।',
      copy: 'कॉपी करें',
      copied: 'कॉपी हो गया',
      reset: 'रीसेट',
      submit: 'जमा करें',
      loading: 'लोड हो रहा है...',
      signInToSave: 'अपनी प्रगति सहेजने, XP कमाने, लीडरबोर्ड पर आने और सर्टिफिकेट पाने के लिए Google से साइन इन करें।',
    },
  },
};
