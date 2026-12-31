import pdfParse from 'pdf-parse/lib/pdf-parse.js';

const COMMON_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express', 'MongoDB',
  'PostgreSQL', 'MySQL', 'Python', 'Django', 'FastAPI', 'Java', 'Spring Boot',
  'C++', 'Go', 'Rust', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform',
  'GraphQL', 'REST API', 'Redux', 'Tailwind CSS', 'HTML', 'CSS', 'Git', 'CI/CD',
  'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'NLP', 'LLM',
  'Data Science', 'SQL', 'Redis', 'Kafka', 'Microservices', 'Agile', 'Scrum',
  'Figma', 'UI/UX', 'Jest', 'Cypress', 'Playwright', 'Linux', 'Socket.IO',
];

export const extractTextFromBuffer = async (file) => {
  if (!file || !file.buffer) return '';

  try {
    if (file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(file.buffer);
      return (parsed.text || '').trim();
    }

    if (file.mimetype === 'text/plain') {
      return file.buffer.toString('utf-8').trim();
    }

    // Basic readable ASCII extraction fallback for DOC/DOCX without heavy binary deps
    const raw = file.buffer.toString('utf-8');
    const cleaned = raw.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
    return cleaned.slice(0, 15000);
  } catch (error) {
    console.warn('Resume text extraction warning:', error.message);
    return '';
  }
};

export const extractSkillsFromText = (text = '') => {
  if (!text) return [];
  const lower = text.toLowerCase();
  return COMMON_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    return regex.test(lower);
  });
};
