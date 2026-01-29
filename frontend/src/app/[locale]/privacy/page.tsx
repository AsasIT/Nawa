
import { useTranslations } from 'next-intl';

export default function PrivacyPolicy() {
    const t = useTranslations('Privacy');

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white shadow-sm rounded-lg border border-slate-200 p-8 sm:p-12">
                <h1 className="text-3xl font-bold text-slate-900 mb-8">
                    Privacy Policy
                </h1>

                <div className="prose prose-slate max-w-none text-slate-600">
                    <p className="mb-4">Last Updated: {new Date().toLocaleDateString()}</p>

                    <p className="mb-6">
                        Welcome to Nawa ("we," "our," or "us"). We are committed to protecting your privacy and ensuring your personal data is handled in a safe and responsible manner. This policy outlines how we collect, use, and protect your information when you visit nawaiq.com.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800 mt-8 mb-4">1. Information We Collect</h2>
                    <p>
                        We may collect the following types of information:
                    </p>
                    <ul className="list-disc pl-5 mb-4 space-y-2">
                        <li><strong>Personal Information:</strong> Name, email address, phone number, and business details when you register or contact us.</li>
                        <li><strong>Usage Data:</strong> Information about how you interact with our website, such as IP address, browser type, and pages visited.</li>
                        <li><strong>Platform Data:</strong> If you connect social media platforms (e.g., Instagram), we process messaging data strictly to provide the requested services.</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-slate-800 mt-8 mb-4">2. How We Use Your Information</h2>
                    <p>
                        We use your data to:
                    </p>
                    <ul className="list-disc pl-5 mb-4 space-y-2">
                        <li>Provide and maintain our services.</li>
                        <li>Process transactions and manage your account.</li>
                        <li>Send administrative information, such as updates to terms or policies.</li>
                        <li>Respond to your inquiries and support requests.</li>
                    </ul>

                    <h2 className="text-xl font-semibold text-slate-800 mt-8 mb-4">3. Data Security</h2>
                    <p className="mb-4">
                        We implement robust security measures, including encryption and strict access controls, to protect your personal information. However, no method of transmission over the Internet is 100% secure.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800 mt-8 mb-4">4. Sharing of Information</h2>
                    <p className="mb-4">
                        We do not sell your personal information. We may share data with trusted third-party service providers (e.g., hosting, analytics) solely to assist in operating our services, bound by confidentiality agreements.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800 mt-8 mb-4">5. Your Rights</h2>
                    <p className="mb-4">
                        You have the right to access, correct, or delete your personal information. Contact us at support@nawaiq.com to exercise these rights.
                    </p>

                    <h2 className="text-xl font-semibold text-slate-800 mt-8 mb-4">6. Contact Us</h2>
                    <p className="mb-4">
                        If you have any questions about this Privacy Policy, please contact us at: <br />
                        <strong>Email:</strong> support@nawaiq.com <br />
                        <strong>Website:</strong> nawaiq.com
                    </p>
                </div>
            </div>
        </div>
    );
}
