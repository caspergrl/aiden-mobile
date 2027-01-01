import { C, serif, sans } from './theme';
import { Sheet } from './HelpCard';

// The terms and privacy policy, readable without leaving the app.

const legalP  = { fontSize:15, color:"#4a4038", lineHeight:1.85, marginBottom:14, fontFamily:sans };
const legalH2 = { fontSize:16, fontWeight:700, color:C.text, fontFamily:serif, marginBottom:10, marginTop:28 };
const legalUl = { fontSize:15, color:"#4a4038", lineHeight:1.85, paddingLeft:20, marginBottom:14, fontFamily:sans };

function PrivacyPolicyContent() {
  return (
    <>
      <p style={{ fontSize:12, color:C.mutedLight, fontFamily:sans, marginBottom:20 }}>Effective January 15, 2027, or the day you agree to it in Aiden if that is sooner. Replaces the version dated July 5, 2026.</p>
      <p style={legalP}>Aiden Caregiving, LLC ("we," "our," or "us") is committed to protecting the privacy of the caregivers and families who use our platform. This Privacy Policy explains what information we collect, how we use it, and the choices you have regarding your data.</p>
      <p style={{ ...legalH2 }}>1. Information We Collect</p>
      <p style={legalP}><strong>Account information.</strong> When you create an account, we collect your name and email address. Google Firebase, which runs our sign-in, stores your password in a scrambled form that we cannot read. You can also add a phone number and photo.</p>
      <p style={legalP}><strong>Care recipient information.</strong> You may choose to enter information about the people you care for, including their name, date of birth, sex, email, phone number, address, medical conditions, allergies, medications, mobility needs, insurance plans, insurance card photos and details, care team, emergency contacts, photo, documents, and care notes. You provide this voluntarily, and it is stored in your account. Please only enter information you have the right to share.</p>
      <p style={legalP}><strong>Appointment and scheduling data.</strong> We store appointments, reminders, and calendar events you create within Aiden.</p>
      <p style={legalP}><strong>AI assistant conversations.</strong> When you use Ask Aiden, your messages and the responses are stored in your account.</p>
      <p style={legalP}><strong>Helpers.</strong> If you ask family or friends for help, we store the names you give them, your requests, and their answers.</p>
      <p style={legalP}><strong>Accounts you connect (optional).</strong> From Google Calendar, we store the connected email address and the number of events found, not the events. When you import from Epic MyChart, Aiden reads the patient's contact details, medications, allergies, conditions, insurance, doctors and upcoming appointments on your device, and saves only what you choose. We also save the patient's name, photo and MyChart patient ID to remember the connection. We don't keep your MyChart password. Disconnecting removes the imported appointments; anything else you imported stays until you delete it. Apple Health and Health Connect data is read on your device, and we store only that it is connected.</p>
      <p style={legalP}><strong>Technical data.</strong> Our systems and hosting provider record technical information, such as your IP address, device type, and errors, to run Aiden, fix problems, and keep it secure. We do not use analytics or advertising trackers.</p>
      <p style={{ ...legalH2 }}>2. How We Use Your Information</p>
      <ul style={legalUl}>
        <li>Provide, maintain, and improve the Aiden platform</li>
        <li>Personalise your experience based on your care recipients</li>
        <li>Send appointment reminders and notifications you have requested</li>
        <li>Help identify local help, transportation, and other services</li>
        <li>Power Aiden's AI features</li>
        <li>Respond to support requests and communicate about your account</li>
        <li>Detect and prevent fraud and security incidents</li>
      </ul>
      <p style={legalP}>We do not use your health information to serve you advertisements.</p>
      <p style={{ ...legalH2 }}>3. Data Storage and Security</p>
      <p style={legalP}>Your information is stored with Firebase (Google Cloud Platform). Google encrypts it while it is stored and while it travels to and from your device. A small number of people who run Aiden can access stored information when needed to fix a problem, answer your request, or keep the service secure. No system can guarantee absolute security.</p>
      <p style={{ ...legalH2 }}>4. Information Sharing</p>
      <p style={legalP}><strong>We do not sell your personal information.</strong> We share information with companies that help us run Aiden, when you choose to share it, when required by law, or in a business transfer (with advance notice to you).</p>
      <p style={legalP}><strong>Companies that help us.</strong> Google (sign-in, storage, hosting, fonts, and address suggestions, including your approximate area if you allow location access), Anthropic (AI features), the U.S. National Library of Medicine (the medication names you look up), Resend and Twilio (emails and texts, without health details), and Formspree (our website contact form).</p>
      <p style={legalP}><strong>When you share.</strong> Anyone who has a link you create can open it. A helper sees what you need, who it is for, when, and your note, and addresses only if you choose to share them. A shared medication list shows the care recipient's name and medications for up to 30 days.</p>
      <p style={legalP}><strong>Business accounts.</strong> If you use Aiden as part of an organization, the records you create there belong to it. Your team can see shared records. The organization's owner can also see your work to-dos and read your work conversations with Ask Aiden, which staff cannot delete. These records stay with the organization if you leave or delete your account. Your personal Aiden records are separate, and the owner cannot see them.</p>
      <p style={{ ...legalH2 }}>5. AI Features</p>
      <p style={legalP}>Some parts of Aiden use AI provided by Anthropic, an outside company. They stay off until you agree to use them, and you can turn them off in your account settings. When you use one, we send Anthropic the information it needs:</p>
      <ul style={legalUl}>
        <li><strong>Ask Aiden, care guidance, and the family digest:</strong> your first name, what you type, and details about the people you care for, such as their first name or nickname, age, state, conditions, allergies, medications, insurance plan and costs, care team, appointments, tasks, care changes, notes, and the names of uploaded documents. In a business account, Ask Aiden sends only your first name and your messages.</li>
        <li><strong>Insurance card reading and medication list import:</strong> the photos or PDF you choose, everything visible in them, and the medications already saved for that person.</li>
        <li><strong>Insurance appeal letters (website only):</strong> your name, your care recipient's full name, date of birth, conditions, medications, member ID, and the claim details you enter.</li>
      </ul>
      <p style={legalP}>For Ask Aiden, care guidance, and the family digest, we do not send the full name, date of birth, email, phone number, street address, or city saved in your care recipient's profile. Anything you type yourself, such as messages, notes, and file names, may be sent as you wrote it.</p>
      <p style={legalP}>Under Anthropic's commercial terms, it may not use this information to train its AI models. It may keep it for a limited time. AI features give general information, can make mistakes, and are not medical, legal, or financial advice.</p>
      <p style={{ ...legalH2 }}>6. Health Information</p>
      <p style={legalP}>Aiden is a personal organisation tool, not a HIPAA covered entity. Health information you enter is stored as general user data. Always consult qualified professionals for medical decisions.</p>
      <p style={{ ...legalH2 }}>7. Your Rights</p>
      <ul style={legalUl}>
        <li><strong>Access and correction:</strong> Update your info at any time in account settings.</li>
        <li><strong>Deletion:</strong> Delete your account and all associated data at any time. Deletion cannot be undone. It does not include records that belong to an organization you work with.</li>
        <li><strong>Data portability:</strong> Request an export by contacting support@aidencare.co.</li>
      </ul>
      <p style={{ ...legalH2 }}>8. Data Retention</p>
      <p style={legalP}>We keep your information while your account is active. When you delete your account, we delete it from our live systems right away. Copies may remain in our providers' backups and logs for a limited time.</p>
      <p style={{ ...legalH2 }}>9. Children's Privacy</p>
      <p style={legalP}>Aiden is not intended for anyone under 13. We do not knowingly collect data from children.</p>
      <p style={{ ...legalH2 }}>10. Changes</p>
      <p style={legalP}>When we make material changes to this policy, we will tell you by email or in the app at least 14 days before they take effect.</p>
      <p style={{ ...legalH2 }}>11. Contact</p>
      <p style={legalP}>Questions? Contact <strong>Aiden Caregiving, LLC</strong> at <strong>support@aidencare.co</strong></p>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <p style={{ fontSize:12, color:C.mutedLight, fontFamily:sans, marginBottom:20 }}>Effective January 15, 2027, or the day you agree to it in Aiden if that is sooner. Replaces the version dated July 5, 2026.</p>
      <p style={legalP}>By creating an account or using Aiden, you agree to these Terms of Service. Please read them carefully.</p>
      <p style={{ ...legalH2 }}>1. About Aiden</p>
      <p style={legalP}>Aiden is a caregiving organisation and coordination platform operated by Aiden Caregiving, LLC ("we," "our," or "us"). It is not a medical provider, health plan, financial advisor, or legal services firm. Nothing in Aiden constitutes medical, legal, or financial advice.</p>
      <p style={{ ...legalH2 }}>2. Eligibility</p>
      <p style={legalP}>You must be at least 18 years old to use Aiden. By using the service you confirm you have the legal capacity to enter into these Terms.</p>
      <p style={{ ...legalH2 }}>3. Your Account</p>
      <p style={legalP}>You are responsible for maintaining the confidentiality of your login credentials and all activity under your account. Notify us immediately of any unauthorised access at support@aidencare.co.</p>
      <p style={{ ...legalH2 }}>4. Information You Enter</p>
      <p style={legalP}>You retain ownership of all data you enter into Aiden. By entering it, you grant us a limited licence to store and process it solely to provide the service. You are responsible for the accuracy of the information you enter.</p>
      <p style={{ ...legalH2 }}>5. Permitted Use</p>
      <p style={legalP}>You may use Aiden only for lawful caregiving coordination. You agree not to attempt to access other users' data, reverse-engineer the platform, introduce malware, or use automated scraping tools.</p>
      <p style={{ ...legalH2 }}>6. Ask Aiden AI Assistant</p>
      <p style={legalP}>Ask Aiden provides general information to support caregiving decisions — it is not a substitute for professional advice. AI responses may be inaccurate or incomplete. Never delay seeking emergency medical care based on an AI response. Aiden's AI features are provided by an outside company, Anthropic, and stay off until you agree to use them. Our Privacy Policy explains what is sent.</p>
      <p style={{ ...legalH2 }}>7. Price</p>
      <p style={legalP}>Aiden is currently free. If we introduce paid plans, we will tell you at least 30 days in advance, and we will not charge you unless you choose a paid plan.</p>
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
      <p style={legalP}>Questions? Contact <strong>Aiden Caregiving, LLC</strong> at <strong>support@aidencare.co</strong></p>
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
