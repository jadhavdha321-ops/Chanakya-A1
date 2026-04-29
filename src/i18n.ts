import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "brand": "Chanakya A1 Home Tutor",
      "admin_name": "Dhananjay Jadhav",
      "home": "Home",
      "enquire": "Parent Enquiry",
      "tutor_reg": "Tutor Registration",
      "admin": "Admin Dashboard",
      "contact_us": "Contact Admin",
      "hero_title": "Premium Math & Science Home Tutoring",
      "hero_subtitle": "Chhatrapati Sambhajinagar's Expert Home Tutors",
      "parent_form": "Parent Enquiry Form",
      "tutor_form": "Tutor Registration Form",
      "name": "Name",
      "mobile": "Mobile Number",
      "address": "Address (Local Area)",
      "student_name": "Student Name",
      "student_age": "Student Age",
      "student_sex": "Sex",
      "student_class": "Class (5-10)",
      "board": "Board (CBSE/ICSE/State)",
      "subject": "Subject",
      "last_marks": "Last Year Marks",
      "total_marks": "Total Marks",
      "percentage": "Percentage (%)",
      "submit": "Submit Enquiry",
      "tutor_dob": "Date of Birth",
      "qualification": "Qualification",
      "subject_readiness": "Subjects You Can Teach",
      "math5_8": "Mathematics (Class 5-8)",
      "science5_8": "Science (Class 5-8)",
      "math9_10": "Mathematics (Class 9-10)",
      "physics9_10": "Physics (Class 9-10)",
      "chemistry9_10": "Chemistry (Class 9-10)",
      "biology9_10": "Biology (Class 9-10)",
      "allSubjects5_10": "All Subjects (Class 5-10)",
      "register": "Register as Tutor",
      "security_deposit_info": "Note: A mandatory ₹2,000 security deposit is required for activation.",
      "footer_info": "Exclusively serving Chhatrapati Sambhajinagar, Maharashtra.",
      "language_toggle": "Marathi / मराठी"
    }
  },
  mr: {
    translation: {
      "brand": "चाणक्य A1 होम ट्यूटर",
      "admin_name": "धनंजय जाधव",
      "home": "होम",
      "enquire": "पालक चौकशी",
      "tutor_reg": "ट्यूटर नोंदणी",
      "admin": "अ‍ॅडमिन डॅशबोर्ड",
      "contact_us": "अ‍ॅडमिनशी संपर्क साधा",
      "hero_title": "प्रीमियम गणित आणि विज्ञान होम ट्युटोरिंग",
      "hero_subtitle": "छत्रपती संभाजीनगरचे तज्ज्ञ होम ट्यूटर्स",
      "parent_form": "पालक चौकशी फॉर्म",
      "tutor_form": "ट्यूटर नोंदणी फॉर्म",
      "name": "नाव",
      "mobile": "मोबाईल नंबर",
      "address": "पत्ता (स्थानिक परिसर)",
      "student_name": "विद्यार्थ्याचे नाव",
      "student_age": "विद्यार्थ्यांचे वय",
      "student_sex": "लिंग",
      "student_class": "इयत्ता (५-१०)",
      "board": "बोर्ड (CBSE/ICSE/State)",
      "subject": "विषय",
      "last_marks": "मागील वर्षाचे गुण",
      "total_marks": "एकूण गुण",
      "percentage": "टक्केवारी (%)",
      "submit": "चौकशी सबमिट करा",
      "tutor_dob": "जन्मतारीख",
      "qualification": "शैक्षणिक पात्रता",
      "subject_readiness": "तुम्ही शिकवू शकणारे विषय",
      "math5_8": "गणित (इयत्ता ५-८)",
      "science5_8": "विज्ञान (इयत्ता ५-८)",
      "math9_10": "गणित (इयत्ता ९-१०)",
      "physics9_10": "भौतिकशास्त्र (इयत्ता ९-१०)",
      "chemistry9_10": "रसायनशास्त्र (इयत्ता ९-१०)",
      "biology9_10": "जीवशास्त्र (इयत्ता ९-१०)",
      "allSubjects5_10": "सर्व विषय (इयत्ता ५-१०)",
      "register": "ट्यूटर म्हणून नोंदणी करा",
      "security_deposit_info": "टीप: क्रियाशीलतेसाठी ₹२,००० सुरक्षा ठेव अनिवार्य आहे.",
      "footer_info": "केवळ छत्रपती संभाजीनगर, महाराष्ट्र साठी सेवा.",
      "language_toggle": "English"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
