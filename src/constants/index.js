export const STORAGE_KEYS = {
  profiles:'df_profiles', todos:'df_todos', notes:'df_notes', questions:'df_questions',
  goals:'df_goals', applications:'df_applications', prep:'df_prep',
  sessions:'df_sessions', streakData:'df_streakdata',
}

export const PLATFORMS = [
  { name:'LeetCode',      color:'#f0a04a', icon:'⚡' },
  { name:'Codeforces',    color:'#4a9eff', icon:'🏆' },
  { name:'CodeChef',      color:'#b6632e', icon:'🍴' },
  { name:'HackerRank',    color:'#2ec866', icon:'✅' },
  { name:'GitHub',        color:'#f0f0f0', icon:'🐙' },
  { name:'LinkedIn',      color:'#0077b5', icon:'💼' },
  { name:'GeeksForGeeks', color:'#2f8d46', icon:'📚' },
  { name:'AtCoder',       color:'#8b5cf6', icon:'🎯' },
  { name:'InterviewBit',  color:'#4a9eff', icon:'💡' },
  { name:'Portfolio',     color:'#888888', icon:'🌐' },
  { name:'Other',         color:'#888888', icon:'🔗' },
]

export const DIFFICULTY_COLORS = { Easy:'#a3ff70', Medium:'#f5a623', Hard:'#ff6b6b' }

export const APP_STATUSES = ['Applied','OA','Interview','Offer','Rejected','Ghosted','Withdrawn']
export const APP_STATUS_COLORS = {
  Applied:'#4a9eff', OA:'#8b5cf6', Interview:'#f5a623',
  Offer:'#a3ff70', Rejected:'#ff6b6b', Ghosted:'#888888', Withdrawn:'#666666',
}

export const GOAL_CATEGORIES = ['DSA','System Design','Projects','Certifications','Applications','Learning','Other']
export const GOAL_CATEGORY_COLORS = {
  'DSA':'#a3ff70','System Design':'#4a9eff','Projects':'#f5a623',
  'Certifications':'#8b5cf6','Applications':'#ff6b6b','Learning':'#2ec866','Other':'#888888',
}

export const PREP_TOPICS = ['HR','Behavioral','System Design','OS','DBMS','CN','OOP','DSA','Language Specific','Project-based']

export const TIMER_MODES = {
  pomodoro: { label:'🍅 Pomodoro',    minutes:25 },
  short:    { label:'☕ Short Break', minutes:5  },
  long:     { label:'🌿 Long Break',  minutes:15 },
  custom:   { label:'⚙️ Custom',      minutes:30 },
}

export const NAV_ITEMS = [
  { id:'dashboard',    label:'Dashboard'      },
  { id:'profiles',     label:'Profiles'       },
  { id:'today',        label:"Today's Plan"   },
  { id:'notes',        label:'Notes'          },
  { id:'timer',        label:'Focus Timer'    },
  { id:'questions',    label:'Question Log'   },
  { id:'goals',        label:'Goals'          },
  { id:'applications', label:'Applications'   },
  { id:'prep',         label:'Interview Prep' },
]
