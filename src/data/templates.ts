import type { ResumeTemplate } from '@/types';

export const resumeTemplates: ResumeTemplate[] = [
  {
    id: 'modern-chronological',
    name: 'Modern Chronological',
    description: 'A sleek, modern template focusing on chronological experience.',
    thumbnailUrl: 'https://placehold.co/300x420.png', // Standard A4-ish aspect ratio
    dataAiHint: 'resume modern',
    initialContent: `<h1>[Your Name]</h1>
<p><strong>Contact:</strong> [Your Phone] | [Your Email] | [Your LinkedIn Profile URL]</p>
<p><strong>Address:</strong> [Your City, State]</p>
<hr />
<h2>Professional Summary</h2>
<p>[Write a brief 2-3 sentence summary of your skills, experience, and career goals. Tailor this to the job you're applying for.]</p>
<hr />
<h2>Work Experience</h2>
<h3>[Job Title]</h3>
<p><em>[Company Name] | [City, State]</em> | <em>[Start Date] – [End Date or Present]</em></p>
<ul>
  <li>[Describe your key responsibilities and accomplishments. Use action verbs and quantify achievements whenever possible.]</li>
  <li>[Example: Led a team of 5 engineers to deliver a project 2 weeks ahead of schedule, resulting in a 15% cost saving.]</li>
  <li>[Another responsibility or achievement.]</li>
</ul>
<h3>[Previous Job Title]</h3>
<p><em>[Previous Company Name] | [City, State]</em> | <em>[Start Date] – [End Date]</em></p>
<ul>
  <li>[Responsibility/Achievement]</li>
  <li>[Responsibility/Achievement]</li>
</ul>
<hr />
<h2>Education</h2>
<h3>[Your Degree Name]</h3>
<p><em>[University Name] | [City, State]</em> | <em>[Graduation Year]</em></p>
<p>[Optional: Relevant coursework, GPA if high, honors, etc.]</p>
<hr />
<h2>Skills</h2>
<ul>
  <li><strong>Technical Skills:</strong> [List programming languages, software, tools, etc.]</li>
  <li><strong>Soft Skills:</strong> [List skills like communication, leadership, problem-solving, etc.]</li>
  <li><strong>Languages:</strong> [List languages and proficiency levels, e.g., Spanish (Fluent), French (Conversational)]</li>
</ul>
<hr />
<p><em>Optional Sections: Projects, Certifications, Awards, Volunteer Experience</em></p>`,
  },
  {
    id: 'creative-functional',
    name: 'Creative Functional',
    description: 'A creative template that highlights skills and abilities.',
    thumbnailUrl: 'https://placehold.co/300x420.png',
    dataAiHint: 'resume creative',
    initialContent: `<h1>[Your Name]</h1>
<p>[Your Phone] | [Your Email] | [Portfolio/LinkedIn URL]</p>
<hr />
<h2>Skills & Expertise</h2>
<h3>[Core Skill Area 1, e.g., Graphic Design]</h3>
<ul>
  <li>[Specific Skill 1.1, e.g., Adobe Photoshop, Illustrator]</li>
  <li>[Specific Skill 1.2, e.g., Branding and Identity Design]</li>
  <li>[Accomplishment related to this skill area]</li>
</ul>
<h3>[Core Skill Area 2, e.g., Web Development]</h3>
<ul>
  <li>[Specific Skill 2.1, e.g., HTML, CSS, JavaScript, React]</li>
  <li>[Specific Skill 2.2, e.g., Responsive Web Design]</li>
  <li>[Accomplishment related to this skill area]</li>
</ul>
<hr />
<h2>Key Projects</h2>
<h3>[Project Title 1]</h3>
<p><em>[Link to Project if available]</em></p>
<p>[Briefly describe the project, your role, and the technologies/skills used. Highlight the impact or outcome.]</p>
<h3>[Project Title 2]</h3>
<p><em>[Link to Project if available]</em></p>
<p>[Description of project 2.]</p>
<hr />
<h2>Professional Experience</h2>
<p><em>A brief overview of roles, focusing on where skills were applied rather than detailed responsibilities.</em></p>
<p>[Job Title] at [Company Name] ([Dates])</p>
<p>[Another Job Title] at [Another Company Name] ([Dates])</p>
<hr />
<h2>Education</h2>
<p>[Degree Name], [Major] - [University Name] ([Graduation Year])</p>
<p>[Relevant Certifications or Courses]</p>`,
  },
  {
    id: 'ats-friendly-classic',
    name: 'ATS-Friendly Classic',
    description: 'A classic, no-fuss template designed for Applicant Tracking Systems.',
    thumbnailUrl: 'https://placehold.co/300x420.png',
    dataAiHint: 'resume simple',
    initialContent: `<h2>[YOUR FULL NAME]</h2>
<p>[Your Phone Number] | [Your Email Address] | [Your LinkedIn Profile URL (Optional)] | [Your GitHub/Portfolio URL (Optional)]</p>
<p>[Your City, State, Zip Code (Optional)]</p>
<hr />
<h3>SUMMARY</h3>
<p>[A concise 3-4 line summary highlighting your key skills, years of experience, and career objective. Use keywords relevant to the jobs you are targeting.]</p>
<hr />
<h3>EXPERIENCE</h3>
<p><strong>[Job Title]</strong> | [Company Name], [City, State]</p>
<p><em>[Month Year] – [Month Year or Present]</em></p>
<ul>
  <li>[Start with an action verb. Describe your responsibilities and achievements. Quantify your accomplishments whenever possible. Example: Increased sales by 15% in Q3 by implementing a new marketing strategy.]</li>
  <li>[Another bullet point detailing a key achievement or responsibility.]</li>
  <li>[Focus on accomplishments that match the requirements of the job you're applying for.]</li>
</ul>
<p><strong>[Previous Job Title]</strong> | [Previous Company Name], [City, State]</p>
<p><em>[Month Year] – [Month Year]</em></p>
<ul>
  <li>[Responsibility/Achievement]</li>
  <li>[Responsibility/Achievement]</li>
</ul>
<hr />
<h3>EDUCATION</h3>
<p><strong>[Name of Degree or Certification]</strong> | [Major/Field of Study]</p>
<p>[Name of Institution], [City, State]</p>
<p><em>Graduation: [Month Year] or Expected Graduation: [Month Year]</em></p>
<p>[Optional: GPA (if 3.5 or above), Relevant Coursework, Honors/Awards]</p>
<hr />
<h3>SKILLS</h3>
<p><strong>Technical Skills:</strong> [List specific software, programming languages, tools, etc. Example: Python, Java, SQL, Microsoft Excel, Salesforce]</p>
<p><strong>Other Skills:</strong> [List relevant soft skills, industry-specific knowledge, languages, etc. Example: Project Management, Data Analysis, Fluent in Spanish, Agile Methodologies]</p>`,
  },
];
