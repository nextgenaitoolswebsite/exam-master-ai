# ExamMaster AI

ExamMaster AI helps teachers and examiners automatically evaluate students' handwritten examination answer sheets using OCR and AI.

## Features

### Authentication & Roles
- Register, Login, Logout, Forgot Password, Password Reset
- Six roles: Super Admin, Organization Admin, Head Examiner, Teacher, Examiner, Reviewer
- Role-based access control with organization data isolation
- Secure session management via Neon Auth

### Examination Management
- Create, edit, delete examinations
- Configure exam name, institution, class/grade, subject, type, date, duration, marks, academic year, instructions
- Validate question marks equal examination total marks

### Question Paper & Answer Key
- Create MCQ, short answer, descriptive, mathematics, and science questions
- Add subquestions with individual marks
- Set correct answers, marking rubrics, alternative answers, partial marking rules
- Upload question paper PDFs and images

### Student Management
- Add, edit, delete students
- Assign roll numbers and class/grade
- View individual examination history

### Answer Sheet Scanning (Android)
- Camera capture and gallery import
- PDF and image support (JPEG, PNG, WebP)
- Image compression, rotation, page reordering
- Multiple-page scanning with preview
- Duplicate detection and upload retry

### OCR Engine
- Google Vision OCR for handwritten Bengali and English
- Page-wise OCR with confidence scores
- Manual OCR correction and low-confidence warnings

### AI Answer Evaluation
- OpenAI-powered provisional grading
- Semantic answer comparison with evidence quotes
- Partial marks, missing concepts, mistake identification
- Confidence scores and teacher review flags

### Teacher Review & Approval
- Review OCR text, question mappings, and AI evaluations
- Approve, change, reject, or request re-evaluation
- Full audit history of all mark changes
- Only teacher-approved marks become final

### Results & Reports
- Question-wise, subject-wise, and total marks
- Percentage, grade, GPA, pass/fail status
- Professional marksheets with PDF and Excel export

### Settings
- Profile, language (English/Bengali), theme (light/dark/system)
- Organization management
- OCR and AI provider configuration
- Grading preferences and notification preferences
- Data privacy and account security

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Routing**: React Router
- **State**: TanStack Query
- **Mobile**: Capacitor (Android)
- **Backend**: Nitro (serverless), Neon Postgres
- **Auth**: Neon Auth
- **OCR**: Google Vision API
- **AI**: OpenAI API

## Getting Started

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Android Build

See [ANDROID_BUILD.md](./ANDROID_BUILD.md) for complete Android packaging instructions.

### Backend Setup

The backend runs on Nitro with Neon Postgres. Required environment variables:

```bash
DATABASE_URL=postgresql://...
NEON_AUTH_BASE_URL=https://...
GOOGLE_VISION_API_KEY=...
OPENAI_API_KEY=...
```

Database tables are created automatically on first deployment.

## Language Support

- English (default)
- Bengali (বাংলা)

Switch languages in Settings > Appearance.

## Theme Support

- Light mode
- Dark mode
- System preference

Switch themes in Settings > Appearance.

## Security

- API keys are stored server-side only — never in the Android app
- Organization data isolation prevents cross-organization access
- Role-based access control for all operations
- Audit logs track all mark changes and approvals
- Answer sheet images are stored privately with signed URLs

## License

Private - Educational Use Only
