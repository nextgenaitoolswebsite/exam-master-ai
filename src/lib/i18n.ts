// Internationalization - English and Bengali

export type Language = "en" | "bn";

export interface Translations {
  // Common
  app_name: string;
  welcome: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  create: string;
  update: string;
  search: string;
  filter: string;
  loading: string;
  saving: string;
  success: string;
  error: string;
  retry: string;
  back: string;
  next: string;
  previous: string;
  submit: string;
  confirm: string;
  close: string;
  no_data: string;
  no_results: string;
  not_found: string;
  required_field: string;
  invalid_email: string;
  password_mismatch: string;
  enter_password: string;
  confirm_password: string;
  creating: string;
  resetting: string;
  logging_in: string;
  sending: string;
  refresh: string;
  language: string;
  english: string;
  bengali: string;
  theme: string;
  light_mode: string;
  dark_mode: string;
  system_theme: string;
  logout: string;
  profile: string;
  settings: string;
  notifications: string;
  help: string;
  about: string;

  // Auth
  login: string;
  register: string;
  login_to_account: string;
  create_account: string;
  email: string;
  password: string;
  forgot_password: string;
  reset_password: string;
  send_reset_link: string;
  reset_link_sent: string;
  already_have_account: string;
  dont_have_account: string;
  full_name: string;
  confirm_password_label: string;
  role: string;
  select_role: string;
  organization: string;
  organization_name: string;
  register_as: string;

  // Roles
  role_super_admin: string;
  role_org_admin: string;
  role_head_examiner: string;
  role_teacher: string;
  role_examiner: string;
  role_reviewer: string;

  // Dashboard
  dashboard: string;
  total_examinations: string;
  total_students: string;
  pending_sheets: string;
  completed_evaluations: string;
  pending_reviews: string;
  recent_examinations: string;
  recent_activities: string;
  evaluation_progress: string;
  quick_actions: string;
  create_examination: string;
  scan_answer_sheet: string;
  view_results: string;
  manage_students: string;

  // Examinations
  examinations: string;
  examination_name: string;
  institution: string;
  class_grade: string;
  subject: string;
  exam_type: string;
  exam_date: string;
  duration: string;
  total_marks: string;
  passing_marks: string;
  academic_year: string;
  instructions: string;
  create_examination_title: string;
  edit_examination: string;
  delete_examination: string;
  delete_confirm: string;
  examinations_list: string;
  no_examinations: string;

  // Questions
  questions: string;
  question_paper: string;
  answer_key: string;
  add_question: string;
  edit_question: string;
  question_text: string;
  question_type: string;
  max_marks: string;
  correct_answer: string;
  marking_rubric: string;
  alternative_answers: string;
  partial_marking: string;
  subquestions: string;
  add_subquestion: string;
  upload_question_paper: string;
  questions_list: string;
  no_questions: string;

  // Students
  students: string;
  add_student: string;
  edit_student: string;
  student_name: string;
  student_id: string;
  roll_number: string;
  class_section: string;
  import_students: string;
  students_list: string;
  no_students: string;
  student_history: string;

  // Scan
  scan: string;
  capture_image: string;
  import_from_gallery: string;
  import_pdf: string;
  crop_image: string;
  rotate_image: string;
  enhance_image: string;
  multiple_pages: string;
  page_preview: string;
  save_draft: string;
  upload_progress: string;
  retry_upload: string;
  scan_answer_sheet_title: string;
  ocr_processing: string;
  ocr_completed: string;
  ocr_failed: string;

  // Results
  results: string;
  question_wise_marks: string;
  subject_wise_marks: string;
  total_marks_obtained: string;
  percentage: string;
  grade: string;
  gpa: string;
  pass_fail: string;
  pass: string;
  fail: string;
  student_rank: string;
  examination_summary: string;
  marksheet: string;
  generate_marksheet: string;
  teacher_review: string;
  approve_marks: string;
  reject_evaluation: string;
  request_re_evaluation: string;
  needs_review: string;
  approved: string;
  rejected: string;
  provisional: string;

  // Reports
  reports: string;
  individual_report: string;
  class_report: string;
  subject_report: string;
  question_analysis: string;
  export_pdf: string;
  export_excel: string;
  download_report: string;

  // Settings
  profile_settings: string;
  account_settings: string;
  notification_settings: string;
  data_privacy: string;
  account_security: string;
  ocr_provider: string;
  ai_provider: string;
  grading_preferences: string;
  api_credentials: string;
  change_password: string;
  current_password: string;
  new_password: string;

  // Status
  status_uploaded: string;
  status_ocr_processing: string;
  status_ocr_review: string;
  status_ready_for_grading: string;
  status_ai_grading: string;
  status_provisional_result: string;
  status_needs_teacher_review: string;
  status_approved: string;
  status_rejected: string;
  status_failed: string;

  // Exam Types
  exam_mid_term: string;
  exam_final_term: string;
  exam_unit_test: string;
  exam_mock_test: string;
  exam_board_exam: string;
  exam_other: string;

  // Question Types
  q_mcq: string;
  q_short_answer: string;
  q_descriptive: string;
  q_mathematics: string;
  q_science: string;

  // Subjects
  subject_bengali: string;
  subject_english: string;
  subject_arabic: string;
  subject_hindi: string;
  subject_urdu: string;
  subject_mathematics: string;
  subject_physics: string;
  subject_chemistry: string;
  subject_biology: string;
  subject_general_science: string;
  subject_ict: string;
  subject_history: string;
  subject_geography: string;
  subject_civics: string;
  subject_economics: string;
  subject_accounting: string;
  subject_business_studies: string;
  subject_computer_science: string;
  subject_programming: string;
  subject_custom: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    // Common
    app_name: "ExamMaster AI",
    welcome: "Welcome",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    update: "Update",
    search: "Search",
    filter: "Filter",
    loading: "Loading...",
    saving: "Saving...",
    success: "Success",
    error: "Error",
    retry: "Retry",
    back: "Back",
    next: "Next",
    previous: "Previous",
    submit: "Submit",
    confirm: "Confirm",
    close: "Close",
    no_data: "No data available",
    no_results: "No results found",
    not_found: "Not found",
    required_field: "This field is required",
    invalid_email: "Please enter a valid email address",
    password_mismatch: "Passwords do not match",
    enter_password: "Please enter your password",
    confirm_password: "Confirm Password",
      creating: "Creating account...",
      resetting: "Resetting...",
      logging_in: "Signing in...",
      sending: "Sending...",
      refresh: "Refresh",
    language: "Language",
    english: "English",
    bengali: "Bengali",
    theme: "Theme",
    light_mode: "Light Mode",
    dark_mode: "Dark Mode",
    system_theme: "System Theme",
    logout: "Logout",
    profile: "Profile",
    settings: "Settings",
    notifications: "Notifications",
    help: "Help",
    about: "About",

    // Auth
    login: "Login",
    register: "Register",
    login_to_account: "Login to your account",
    create_account: "Create your account",
    email: "Email",
    password: "Password",
    forgot_password: "Forgot Password?",
    reset_password: "Reset Password",
    send_reset_link: "Send Reset Link",
    reset_link_sent: "Reset link sent to your email",
    already_have_account: "Already have an account?",
    dont_have_account: "Don't have an account?",
    full_name: "Full Name",
    confirm_password_label: "Confirm Password",
    role: "Role",
    select_role: "Select your role",
    organization: "Organization",
    organization_name: "Organization Name",
    register_as: "Register as",

    // Roles
    role_super_admin: "Super Admin",
    role_org_admin: "Organization Admin",
    role_head_examiner: "Head Examiner",
    role_teacher: "Teacher",
    role_examiner: "Examiner",
    role_reviewer: "Reviewer",

    // Dashboard
    dashboard: "Dashboard",
    total_examinations: "Total Examinations",
    total_students: "Total Students",
    pending_sheets: "Pending Answer Sheets",
    completed_evaluations: "Completed Evaluations",
    pending_reviews: "Pending Teacher Reviews",
    recent_examinations: "Recent Examinations",
    recent_activities: "Recent Activities",
    evaluation_progress: "Evaluation Progress",
    quick_actions: "Quick Actions",
    create_examination: "Create Examination",
    scan_answer_sheet: "Scan Answer Sheet",
    view_results: "View Results",
    manage_students: "Manage Students",

    // Examinations
    examinations: "Examinations",
    examination_name: "Examination Name",
    institution: "Institution",
    class_grade: "Class / Grade",
    subject: "Subject",
    exam_type: "Examination Type",
    exam_date: "Examination Date",
    duration: "Duration (minutes)",
    total_marks: "Total Marks",
    passing_marks: "Passing Marks",
    academic_year: "Academic Year",
    instructions: "Instructions",
    create_examination_title: "Create Examination",
    edit_examination: "Edit Examination",
    delete_examination: "Delete Examination",
    delete_confirm: "Are you sure you want to delete this examination?",
    examinations_list: "Examinations List",
    no_examinations: "No examinations found",

    // Questions
    questions: "Questions",
    question_paper: "Question Paper",
    answer_key: "Answer Key",
    add_question: "Add Question",
    edit_question: "Edit Question",
    question_text: "Question Text",
    question_type: "Question Type",
    max_marks: "Maximum Marks",
    correct_answer: "Correct Answer",
    marking_rubric: "Marking Rubric",
    alternative_answers: "Alternative Answers",
    partial_marking: "Partial Marking Rules",
    subquestions: "Subquestions",
    add_subquestion: "Add Subquestion",
    upload_question_paper: "Upload Question Paper",
    questions_list: "Questions List",
    no_questions: "No questions found",

    // Students
    students: "Students",
    add_student: "Add Student",
    edit_student: "Edit Student",
    student_name: "Student Name",
    student_id: "Student ID",
    roll_number: "Roll Number",
    class_section: "Class / Section",
    import_students: "Import Students",
    students_list: "Students List",
    no_students: "No students found",
    student_history: "Student History",

    // Scan
    scan: "Scan",
    capture_image: "Capture Image",
    import_from_gallery: "Import from Gallery",
    import_pdf: "Import PDF",
    crop_image: "Crop Image",
    rotate_image: "Rotate Image",
    enhance_image: "Enhance Image",
    multiple_pages: "Multiple Pages",
    page_preview: "Page Preview",
    save_draft: "Save Draft",
    upload_progress: "Upload Progress",
    retry_upload: "Retry Upload",
    scan_answer_sheet_title: "Scan Answer Sheet",
    ocr_processing: "OCR Processing",
    ocr_completed: "OCR Completed",
    ocr_failed: "OCR Failed",

    // Results
    results: "Results",
    question_wise_marks: "Question-wise Marks",
    subject_wise_marks: "Subject-wise Marks",
    total_marks_obtained: "Total Marks Obtained",
    percentage: "Percentage",
    grade: "Grade",
    gpa: "GPA",
    pass_fail: "Pass / Fail",
    pass: "Pass",
    fail: "Fail",
    student_rank: "Student Rank",
    examination_summary: "Examination Summary",
    marksheet: "Marksheet",
    generate_marksheet: "Generate Marksheet",
    teacher_review: "Teacher Review",
    approve_marks: "Approve Marks",
    reject_evaluation: "Reject Evaluation",
    request_re_evaluation: "Request Re-evaluation",
    needs_review: "Needs Review",
    approved: "Approved",
    rejected: "Rejected",
    provisional: "Provisional",

    // Reports
    reports: "Reports",
    individual_report: "Individual Student Report",
    class_report: "Class Performance Report",
    subject_report: "Subject Performance Report",
    question_analysis: "Question-wise Analysis",
    export_pdf: "Export PDF",
    export_excel: "Export Excel",
    download_report: "Download Report",

    // Settings
    profile_settings: "Profile Settings",
    account_settings: "Account Settings",
    notification_settings: "Notification Settings",
    data_privacy: "Data Privacy",
    account_security: "Account Security",
    ocr_provider: "OCR Provider",
    ai_provider: "AI Provider",
    grading_preferences: "Grading Preferences",
    api_credentials: "API Credentials",
    change_password: "Change Password",
    current_password: "Current Password",
    new_password: "New Password",

    // Status
    status_uploaded: "Uploaded",
    status_ocr_processing: "OCR Processing",
    status_ocr_review: "OCR Review",
    status_ready_for_grading: "Ready for Grading",
    status_ai_grading: "AI Grading",
    status_provisional_result: "Provisional Result",
    status_needs_teacher_review: "Needs Teacher Review",
    status_approved: "Approved",
    status_rejected: "Rejected",
    status_failed: "Failed",

    // Exam Types
    exam_mid_term: "Mid Term",
    exam_final_term: "Final Term",
    exam_unit_test: "Unit Test",
    exam_mock_test: "Mock Test",
    exam_board_exam: "Board Exam",
    exam_other: "Other",

    // Question Types
    q_mcq: "Multiple Choice",
    q_short_answer: "Short Answer",
    q_descriptive: "Descriptive",
    q_mathematics: "Mathematics",
    q_science: "Science",

    // Subjects
    subject_bengali: "Bengali",
    subject_english: "English",
    subject_arabic: "Arabic",
    subject_hindi: "Hindi",
    subject_urdu: "Urdu",
    subject_mathematics: "Mathematics",
    subject_physics: "Physics",
    subject_chemistry: "Chemistry",
    subject_biology: "Biology",
    subject_general_science: "General Science",
    subject_ict: "ICT",
    subject_history: "History",
    subject_geography: "Geography",
    subject_civics: "Civics",
    subject_economics: "Economics",
    subject_accounting: "Accounting",
    subject_business_studies: "Business Studies",
    subject_computer_science: "Computer Science",
    subject_programming: "Programming",
    subject_custom: "Custom Subject",
  },
  bn: {
    // Common
    app_name: "এক্সামমাস্টার এআই",
    welcome: "স্বাগতম",
    save: "সংরক্ষণ করুন",
    cancel: "বাতিল",
    delete: "মুছে ফেলুন",
    edit: "সম্পাদনা করুন",
    create: "তৈরি করুন",
    update: "আপডেট করুন",
    search: "অনুসন্ধান",
    filter: "ফিল্টার",
    loading: "লোড হচ্ছে...",
    saving: "সংরক্ষণ হচ্ছে...",
    success: "সফল",
    error: "ত্রুটি",
    retry: "পুনরায় চেষ্টা করুন",
    back: "পেছনে",
    next: "আগে",
    previous: "পূর্ববর্তী",
    submit: "জমা দিন",
    confirm: "নিশ্চিত করুন",
    close: "বন্ধ করুন",
    no_data: "কোন ডেটা উপলব্ধ নেই",
    no_results: "কোন ফলাফল পাওয়া যায়নি",
    not_found: "পাওয়া যায়নি",
    required_field: "এই ক্ষেত্রটি আবশ্যক",
    invalid_email: "দয়া করে একটি বৈধ ইমেল ঠিকানা লিখুন",
    password_mismatch: "পাসওয়ার্ড মেলেনি",
    enter_password: "দয়া করে আপনার পাসওয়ার্ড লিখুন",
    confirm_password: "পাসওয়ার্ড নিশ্চিত করুন",
      creating: "অ্যাকাউন্ট তৈরি হচ্ছে...",
      resetting: "রিসেট হচ্ছে...",
      logging_in: "সাইন ইন হচ্ছে...",
      sending: "পাঠানো হচ্ছে...",
      refresh: "রিফ্রেশ করুন",
    language: "ভাষা",
    english: "ইংরেজি",
    bengali: "বাংলা",
    theme: "থিম",
    light_mode: "লাইট মোড",
    dark_mode: "ডার্ক মোড",
    system_theme: "সিস্টেম থিম",
    logout: "লগআউট",
    profile: "প্রোফাইল",
    settings: "সেটিংস",
    notifications: "নোটিফিকেশন",
    help: "সহায়তা",
    about: "বিষয়ে",

    // Auth
    login: "লগইন",
    register: "নিবন্ধন",
    login_to_account: "আপনার অ্যাকাউন্টে লগইন করুন",
    create_account: "আপনার অ্যাকাউন্ট তৈরি করুন",
    email: "ইমেল",
    password: "পাসওয়ার্ড",
    forgot_password: "পাসওয়ার্ড ভুলে গেছেন?",
    reset_password: "পাসওয়ার্ড রিসেট করুন",
    send_reset_link: "রিসেট লিঙ্ক পাঠান",
    reset_link_sent: "রিসেট লিঙ্ক আপনার ইমেলে পাঠানো হয়েছে",
    already_have_account: "পূর্বে অ্যাকাউন্ট আছে?",
    dont_have_account: "অ্যাকাউন্ট নেই?",
    full_name: "পূর্ণ নাম",
    confirm_password_label: "পাসওয়ার্ড নিশ্চিত করুন",
    role: "ভূমিকা",
    select_role: "আপনার ভূমিকা নির্বাচন করুন",
    organization: "সংগঠন",
    organization_name: "সংগঠনের নাম",
    register_as: "এইভাবে নিবন্ধন করুন",

    // Roles
    role_super_admin: "সুপার অ্যাডমিন",
    role_org_admin: "সংগঠন অ্যাডমিন",
    role_head_examiner: "প্রধান পরীক্ষক",
    role_teacher: "শিক্ষক",
    role_examiner: "পরীক্ষক",
    role_reviewer: "সমীক্ষক",

    // Dashboard
    dashboard: "ড্যাশবোর্ড",
    total_examinations: "মোট পরীক্ষা",
    total_students: "মোট শিক্ষার্থী",
    pending_sheets: "পেন্ডিং উত্তরপত্র",
    completed_evaluations: "সম্পূর্ণ মূল্যায়ন",
    pending_reviews: "শিক্ষক পর্যালোচনার জন্য পেন্ডিং",
    recent_examinations: "সাম্প্রতিক পরীক্ষা",
    recent_activities: "সাম্প্রতিক কার্যক্রম",
    evaluation_progress: "মূল্যায়ন অগ্রগতি",
    quick_actions: "দ্রুত ক্রিয়া",
    create_examination: "পরীক্ষা তৈরি করুন",
    scan_answer_sheet: "উত্তরপত্র স্ক্যান করুন",
    view_results: "ফলাফল দেখুন",
    manage_students: "শিক্ষার্থী পরিচালনা করুন",

    // Examinations
    examinations: "পরীক্ষা",
    examination_name: "পরীক্ষার নাম",
    institution: "প্রতিষ্ঠান",
    class_grade: "শ্রেণি / গ্রেড",
    subject: "বিষয়",
    exam_type: "পরীক্ষার ধরন",
    exam_date: "পরীক্ষার তারিখ",
    duration: "সময়কাল (মিনিট)",
    total_marks: "মোট নম্বর",
    passing_marks: "পাস নম্বর",
    academic_year: "শিক্ষাবর্ষ",
    instructions: "নির্দেশনা",
    create_examination_title: "পরীক্ষা তৈরি করুন",
    edit_examination: "পরীক্ষা সম্পাদনা করুন",
    delete_examination: "পরীক্ষা মুছে ফেলুন",
    delete_confirm: "আপনি কি নিশ্চিত যে এই পরীক্ষাটি মুছে ফেলতে চান?",
    examinations_list: "পরীক্ষার তালিকা",
    no_examinations: "কোন পরীক্ষা পাওয়া যায়নি",

    // Questions
    questions: "প্রশ্ন",
    question_paper: "প্রশ্নপত্র",
    answer_key: "উত্তর কী",
    add_question: "প্রশ্ন যোগ করুন",
    edit_question: "প্রশ্ন সম্পাদনা করুন",
    question_text: "প্রশ্নের পাঠ্য",
    question_type: "প্রশ্নের ধরন",
    max_marks: "সর্বোচ্চ নম্বর",
    correct_answer: "সঠিক উত্তর",
    marking_rubric: "মার্কিং রুব্রিক",
    alternative_answers: "বিকল্প উত্তর",
    partial_marking: "আংশিক নম্বর নিয়ম",
    subquestions: "উপ-প্রশ্ন",
    add_subquestion: "উপ-প্রশ্ন যোগ করুন",
    upload_question_paper: "প্রশ্নপত্র আপলোড করুন",
    questions_list: "প্রশ্নের তালিকা",
    no_questions: "কোন প্রশ্ন পাওয়া যায়নি",

    // Students
    students: "শিক্ষার্থী",
    add_student: "শিক্ষার্থী যোগ করুন",
    edit_student: "শিক্ষার্থী সম্পাদনা করুন",
    student_name: "শিক্ষার্থীর নাম",
    student_id: "শিক্ষার্থী আইডি",
    roll_number: "রোল নম্বর",
    class_section: "শ্রেণি / বিভাগ",
    import_students: "শিক্ষার্থী আমদানি করুন",
    students_list: "শিক্ষার্থীদের তালিকা",
    no_students: "কোন শিক্ষার্থী পাওয়া যায়নি",
    student_history: "শিক্ষার্থীর ইতিহাস",

    // Scan
    scan: "স্ক্যান",
    capture_image: "চিত্র ধারণ করুন",
    import_from_gallery: "গ্যালারি থেকে আমদানি করুন",
    import_pdf: "পিডিএফ আমদানি করুন",
    crop_image: "চিত্র কাটুন",
    rotate_image: "চিত্র ঘুরান",
    enhance_image: "চিত্র উন্নত করুন",
    multiple_pages: "একাধিক পৃষ্ঠা",
    page_preview: "পৃষ্ঠা প্রিভিউ",
    save_draft: "ড্রাফট সংরক্ষণ করুন",
    upload_progress: "আপলোড অগ্রগতি",
    retry_upload: "পুনরায় আপলোড করুন",
    scan_answer_sheet_title: "উত্তরপত্র স্ক্যান করুন",
    ocr_processing: "OCR প্রসেসিং",
    ocr_completed: "OCR সম্পন্ন",
    ocr_failed: "OCR ব্যর্থ",

    // Results
    results: "ফলাফল",
    question_wise_marks: "প্রশ্নভিত্তিক নম্বর",
    subject_wise_marks: "বিষয়ভিত্তিক নম্বর",
    total_marks_obtained: "প্রাপ্ত মোট নম্বর",
    percentage: "শতকরা",
    grade: "গ্রেড",
    gpa: "জিপিএ",
    pass_fail: "পাস / ফেল",
    pass: "পাস",
    fail: "ফেল",
    student_rank: "শিক্ষার্থীর র‍্যাঙ্ক",
    examination_summary: "পরীক্ষার সারাংশ",
    marksheet: "মার্কশিট",
    generate_marksheet: "মার্কশিট তৈরি করুন",
    teacher_review: "শিক্ষক পর্যালোচনা",
    approve_marks: "নম্বর অনুমোদন করুন",
    reject_evaluation: "মূল্যায়ন প্রত্যাখ্যান করুন",
    request_re_evaluation: "পুনর্মূল্যায়নের অনুরোধ করুন",
    needs_review: "পর্যালোচনার প্রয়োজন",
    approved: "অনুমোদিত",
    rejected: "প্রত্যাখ্যানিত",
    provisional: "অস্থায়ী",

    // Reports
    reports: "রিপোর্ট",
    individual_report: "ব্যক্তিগত শিক্ষার্থী রিপোর্ট",
    class_report: "শ্রেণি পারফরম্যান্স রিপোর্ট",
    subject_report: "বিষয় পারফরম্যান্স রিপোর্ট",
    question_analysis: "প্রশ্নভিত্তিক বিশ্লেষণ",
    export_pdf: "পিডিএফ রপ্তানি করুন",
    export_excel: "এক্সেল রপ্তানি করুন",
    download_report: "রিপোর্ট ডাউনলোড করুন",

    // Settings
    profile_settings: "প্রোফাইল সেটিংস",
    account_settings: "অ্যাকাউন্ট সেটিংস",
    notification_settings: "নোটিফিকেশন সেটিংস",
    data_privacy: "ডেটা গোপনীয়তা",
    account_security: "অ্যাকাউন্ট নিরাপত্তা",
    ocr_provider: "OCR প্রদানকারী",
    ai_provider: "এআই প্রদানকারী",
    grading_preferences: "গ্রেডিং পছন্দ",
    api_credentials: "API ক্রেডেনশিয়াল",
    change_password: "পাসওয়ার্ড পরিবর্তন করুন",
    current_password: "বর্তমান পাসওয়ার্ড",
    new_password: "নতুন পাসওয়ার্ড",

    // Status
    status_uploaded: "আপলোড করা হয়েছে",
    status_ocr_processing: "OCR প্রসেসিং",
    status_ocr_review: "OCR পর্যালোচনা",
    status_ready_for_grading: "গ্রেডিংয়ের জন্য প্রস্তুত",
    status_ai_grading: "এআই গ্রেডিং",
    status_provisional_result: "অস্থায়ী ফলাফল",
    status_needs_teacher_review: "শিক্ষক পর্যালোচনার প্রয়োজন",
    status_approved: "অনুমোদিত",
    status_rejected: "প্রত্যাখ্যানিত",
    status_failed: "ব্যর্থ",

    // Exam Types
    exam_mid_term: "মিড টার্ম",
    exam_final_term: "ফাইনাল টার্ম",
    exam_unit_test: "ইউনিট টেস্ট",
    exam_mock_test: "মক টেস্ট",
    exam_board_exam: "বোর্ড পরীক্ষা",
    exam_other: "অন্যান্য",

    // Question Types
    q_mcq: "বহুনির্বাচনী",
    q_short_answer: "সংক্ষিপ্ত উত্তর",
    q_descriptive: "বিবরণী",
    q_mathematics: "গণিত",
    q_science: "বিজ্ঞান",

    // Subjects
    subject_bengali: "বাংলা",
    subject_english: "ইংরেজি",
    subject_arabic: "আরবি",
    subject_hindi: "হিন্দি",
    subject_urdu: "উর্দু",
    subject_mathematics: "গণিত",
    subject_physics: "ভৌতবিদ্যা",
    subject_chemistry: "রসায়ন",
    subject_biology: "জীববিজ্ঞান",
    subject_general_science: "সাধারণ বিজ্ঞান",
    subject_ict: "আইসিটি",
    subject_history: "ইতিহাস",
    subject_geography: "ভূগোল",
    subject_civics: "নাগরিকশাস্ত্র",
    subject_economics: "অর্থনীতি",
    subject_accounting: "হিসাবরক্ষণ",
    subject_business_studies: "ব্যবসায় অধ্যয়ন",
    subject_computer_science: "কম্পিউটার বিজ্ঞান",
    subject_programming: "প্রোগ্রামিং",
    subject_custom: "কাস্টম বিষয়",
  },
};

export function t(key: keyof Translations, lang: Language = "en"): string {
  return translations[lang][key] || key;
}