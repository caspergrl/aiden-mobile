import { C, serif, sans } from './theme';
import { Sheet } from './HelpCard';

// The terms and privacy policy, readable without leaving the app.

const legalP  = { fontSize:15, color:"#4a4038", lineHeight:1.85, marginBottom:14, fontFamily:sans };
const legalH2 = { fontSize:16, fontWeight:700, color:C.text, fontFamily:serif, marginBottom:10, marginTop:28 };
const legalUl = { fontSize:15, color:"#4a4038", lineHeight:1.85, paddingLeft:20, marginBottom:14, fontFamily:sans };

function PrivacyPolicyContent() {
  return (
    <>
      <p style={{ fontSize:12, color:C.mutedLight, fontFamily:sans, marginBottom:20 }}>Effective date: July 5, 2026</p>
      <p style={legalP}>Aiden Caregiving, LLC ("we," "our," or "us") is committed to protecting the privacy of the caregivers and families who use our platform. This Privacy Policy explains what information we collect, how we use it, and the choices you have regarding your data.</p>
      <p style={{ ...legalH2 }}>1. Information We Collect</p>
      <p style={legalP}><strong>Account information.</strong> When you create an account, we collect your name, email address, and a hashed password.</p>
      <p style={legalP}><strong>Care recipient information.</strong> You may choose to enter information about the people you care for, including their name, age, medical conditions, medications, insurance plans, doctors, and care notes. This information is provided voluntarily and stored securely in your account.</p>
      <p style={legalP}><strong>Appointment and scheduling data.</strong> We store appointments, reminders, and calendar events you create within Aiden.</p>
      <p style={legalP}><strong>AI assistant conversations.</strong> When you use Ask Aiden, your messages and generated responses are associated with your account.</p>
      <p style={legalP}><strong>Usage data.</strong> We collect standard technical information — device type, OS, IP address, and actions taken — to improve the service and diagnose issues.</p>
      <p style={{ ...legalH2 }}>2. How We Use Your Information</p>
      <ul style={legalUl}>
        <li>Provide, maintain, and improve the Aiden platform</li>
        <li>Personalise your experience based on your care recipients</li>
        <li>Send appointment reminders and notifications you have requested</li>
        <li>Power the Ask Aiden AI assistant</li>
        <li>Respond to support requests and communicate about your account</li>
        <li>Detect and prevent fraud and security incidents</li>
      </ul>
      <p style={legalP}>We do not use your health information to serve you advertisements.</p>
      <p style={{ ...legalH2 }}>3. Data Storage and Security</p>
      <p style={legalP}>All data is stored using Firebase (Google Cloud Platform), which maintains SOC 2 Type II and ISO 27001 compliance. Data is encrypted at rest and in transit. Access within our systems is restricted to authorised personnel.</p>
      <p style={{ ...legalH2 }}>4. Information Sharing</p>
      <p style={legalP}><strong>We do not sell your personal information.</strong> We share data only with trusted service providers who process it on our behalf, when required by law, or in a business transfer (with advance notice to you).</p>
      <p style={{ ...legalH2 }}>5. Health Information</p>
      <p style={legalP}>Aiden is a personal organisation tool, not a HIPAA covered entity. Health information you enter is stored as general user data. Always consult qualified professionals for medical decisions.</p>
      <p style={{ ...legalH2 }}>6. Your Rights</p>
      <ul style={legalUl}>
        <li><strong>Access and correction:</strong> Update your info at any time in account settings.</li>
        <li><strong>Deletion:</strong> Delete your account and all associated data at any time. Deletion is permanent and irreversible.</li>
        <li><strong>Data portability:</strong> Request an export by contacting privacy@aiden.care.</li>
      </ul>
      <p style={{ ...legalH2 }}>7. Data Retention</p>
      <p style={legalP}>We retain your data while your account is active. Deleted accounts are purged within 30 days.</p>
      <p style={{ ...legalH2 }}>8. Children's Privacy</p>
      <p style={legalP}>Aiden is not intended for anyone under 13. We do not knowingly collect data from children.</p>
      <p style={{ ...legalH2 }}>9. Contact</p>
      <p style={legalP}>Questions? Contact <strong>Aiden Caregiving, LLC</strong> at <strong>privacy@aiden.care</strong></p>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <p style={{ fontSize:12, color:C.mutedLight, fontFamily:sans, marginBottom:20 }}>Effective date: July 5, 2026</p>
      <p style={legalP}>By creating an account or using Aiden, you agree to these Terms of Service. Please read them carefully.</p>
      <p style={{ ...legalH2 }}>1. About Aiden</p>
      <p style={legalP}>Aiden is a caregiving organisation and coordination platform operated by Aiden Caregiving, LLC ("we," "our," or "us"). It is not a medical provider, health plan, financial advisor, or legal services firm. Nothing in Aiden constitutes medical, legal, or financial advice.</p>
      <p style={{ ...legalH2 }}>2. Eligibility</p>
      <p style={legalP}>You must be at least 18 years old to use Aiden. By using the service you confirm you have the legal capacity to enter into these Terms.</p>
      <p style={{ ...legalH2 }}>3. Your Account</p>
      <p style={legalP}>You are responsible for maintaining the confidentiality of your login credentials and all activity under your account. Notify us immediately of any unauthorised access at support@aiden.care.</p>
      <p style={{ ...legalH2 }}>4. Information You Enter</p>
      <p style={legalP}>You retain ownership of all data you enter into Aiden. By entering it, you grant us a limited licence to store and process it solely to provide the service. You are responsible for the accuracy of the information you enter.</p>
      <p style={{ ...legalH2 }}>5. Permitted Use</p>
      <p style={legalP}>You may use Aiden only for lawful caregiving coordination. You agree not to attempt to access other users' data, reverse-engineer the platform, introduce malware, or use automated scraping tools.</p>
      <p style={{ ...legalH2 }}>6. Ask Aiden AI Assistant</p>
      <p style={legalP}>Ask Aiden provides general information to support caregiving decisions — it is not a substitute for professional advice. AI responses may be inaccurate or incomplete. Never delay seeking emergency medical care based on an AI response.</p>
      <p style={{ ...legalH2 }}>7. Subscriptions</p>
      <p style={legalP}>Aiden offers a free tier and optional paid plans. Paid subscriptions are billed monthly or annually and are non-refundable except as required by law. You may cancel at any time from account settings.</p>
      <p style={{ ...legalH2 }}>8. Intellectual Property</p>
      <p style={legalP}>Aiden and all its content — design, logo, software, and written content — are owned by us. You may not copy, modify, or distribute our content without written consent.</p>
      <p style={{ ...legalH2 }}>9. Disclaimers</p>
      <p style={legalP}>Aiden is provided "as is" without warranties of any kind. We do not warrant that the service will be uninterrupted or error-free.</p>
      <p style={{ ...legalH2 }}>10. Limitation of Liability</p>
      <p style={legalP}>To the extent permitted by law, Aiden Caregiving, LLC shall not be liable for indirect, incidental, or consequential damages. Our total liability shall not exceed the greater of the amount you paid us in the past 12 months or $50.</p>
      <p style={{ ...legalH2 }}>11. Termination</p>
      <p style={legalP}>You may delete your account at any time. We may suspend access if we believe you have violated these Terms.</p>
      <p style={{ ...legalH2 }}>12. Governing Law</p>
      <p style={legalP}>These Terms are governed by the laws of the State of California. Disputes are resolved by binding arbitration under AAA rules in San Francisco, CA.</p>
      <p style={{ ...legalH2 }}>13. Contact</p>
      <p style={legalP}>Questions? Contact <strong>Aiden Caregiving, LLC</strong> at <strong>legal@aiden.care</strong></p>
    </>
  );
}

/** `which`: 'terms' or 'privacy' */
export default function LegalDoc({ which, onClose }) {
  return (
    <Sheet title={which === 'terms' ? 'Terms of Service' : 'Privacy Policy'} onClose={onClose}>
      {which === 'terms' ? <TermsContent /> : <PrivacyPolicyContent />}
    </Sheet>
  );
}
