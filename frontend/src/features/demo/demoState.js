// Everything in this module is fictional and ephemeral. It must never import
// the authenticated API, localStorage, external services or real profile data.
export const demoJobs = [
  { id: 'frontend', title: 'Frontend Developer', company: 'Example Studio', location: 'Remote', type: 'Full-time', skills: ['React', 'TypeScript', 'CSS'], description: 'Build accessible, thoughtful interfaces with a design-led team.' },
  { id: 'backend', title: 'Backend Developer', company: 'Sample Works', location: 'Hybrid', type: 'Full-time', skills: ['Node.js', 'MongoDB', 'REST'], description: 'Help a small engineering team build reliable APIs and data services.' },
  { id: 'design', title: 'Product Design Intern', company: 'Fictional Co.', location: 'Remote', type: 'Internship', skills: ['Figma', 'Accessibility', 'Research'], description: 'Explore user needs and prototype better experiences alongside a mentor.' },
];
export const demoCandidate = { name: 'Alex Example', headline: 'Junior full-stack developer', skills: ['React', 'TypeScript', 'CSS', 'Node.js', 'MongoDB'] };
export const demoSlots = [
  { id: 'morning', label: 'Next Tuesday · 10:00 AM IST' },
  { id: 'afternoon', label: 'Next Wednesday · 2:00 PM IST' },
  { id: 'evening', label: 'Next Thursday · 4:30 PM IST' },
];
export const statusLabels = { applied: 'Applied', reviewing: 'In review', shortlisted: 'Shortlisted', interview: 'Interview scheduled' };
export const createDemoState = () => ({ applications: {} });
export const getDemoJob = (jobId) => demoJobs.find(job => job.id === jobId);
export const getDemoSlot = (slotId) => demoSlots.find(slot => slot.id === slotId);

export function matchingSkills(job) {
  return job.skills.filter(skill => demoCandidate.skills.includes(skill));
}

export function filterDemoJobs(search) {
  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return demoJobs.filter(job => {
    const searchable = [job.title, job.company, job.location, job.type, ...job.skills].join(' ').toLowerCase();
    return terms.every(term => searchable.includes(term));
  });
}

export function demoReducer(state, action) {
  if (action.type === 'reset') return createDemoState();
  if (!getDemoJob(action.jobId)) return state;
  const application = state.applications[action.jobId];
  const transitions = {
    review: ['applied', 'reviewing'],
    shortlist: ['reviewing', 'shortlisted'],
    interview: ['shortlisted', 'interview'],
  };
  let next;
  if (action.type === 'apply' && !application) {
    next = { status: 'applied', history: ['applied'], slotId: null };
  } else if (application && transitions[action.type]?.[0] === application.status) {
    if (action.type === 'interview' && !getDemoSlot(action.slotId)) return state;
    const status = transitions[action.type][1];
    next = { ...application, status, history: [...application.history, status], slotId: action.type === 'interview' ? action.slotId : null };
  }
  return next ? { ...state, applications: { ...state.applications, [action.jobId]: next } } : state;
}
