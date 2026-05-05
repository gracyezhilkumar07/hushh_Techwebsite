import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import emailjs from "@emailjs/browser";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { MapPin, Phone, Clock } from "lucide-react";
import HushhTechHeader from '../components/hushh-tech-header/HushhTechHeader';
import HushhTechFooter from '../components/hushh-tech-footer/HushhTechFooter';
import HushhTechCta, { HushhTechCtaVariant } from '../components/hushh-tech-cta/HushhTechCta';

const playfair = { fontFamily: "'Playfair Display', serif" };

const reasonOptions = [
  "Infrastructure Consultation",
  "Investment Information",
  "Technical Support",
  "Other"
];

const inputClass =
  'w-full h-12 px-4 rounded-2xl border border-gray-200 bg-white text-[13px] text-black placeholder:text-gray-400 font-light focus:outline-none focus:border-hushh-blue transition-colors';
const maxMessageLength = 2000;

emailjs.init("_TMzDc8Bfy6riSfzq");

export default function Contact() {
  const [num1, setNum1] = useState<number>(0);
  const [num2, setNum2] = useState<number>(0);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [subject, setSubject] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    reason: '',
    message: '',
    captcha: ''
  });

  const [captchaError, setCaptchaError] = useState<string>('');
  const navigate = useNavigate();
  const form = useRef<HTMLFormElement>(null);

  const generateRandomNumbers = () => {
    const randomNum1 = Math.floor(Math.random() * 100);
    const randomNum2 = Math.floor(Math.random() * 100);
    setNum1(randomNum1);
    setNum2(randomNum2);
  };

  useEffect(() => {
    generateRandomNumbers();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const userCaptcha = parseInt(formData.captcha, 10);
    const correctAnswer = num1 + num2;

    if (userCaptcha !== correctAnswer) {
      setCaptchaError('Incorrect sum. Please try again.');
      return;
    } else {
      setCaptchaError('');
    }

    const serviceId = "service_tsuapx9";
    const templateId = "template_50ujflf";
    const userId = "DtG13YmoZDccI-GgA";

    const templateParams = {
      name: formData.name,
      company: formData.company,
      email: formData.email,
      phone: formData.phone,
      reason: formData.reason,
      message: formData.message,
    };

    emailjs.send(serviceId, templateId, templateParams, userId)
      .then((result) => {
        console.log('Email sent successfully:', result.text);
        toast.success('Email sent successfully!');
        navigate('/');
      }, (error) => {
        console.error('Failed to send email:', error.text);
        toast.error('Failed to send email. Please try again later');
      });
  };

  return (
    <div className="bg-white antialiased text-gray-900 min-h-screen flex flex-col selection:bg-hushh-blue selection:text-white">
      <HushhTechHeader />
      <main className="flex-1 w-full max-w-md mx-auto px-6 pb-28 pt-4 lg:max-w-7xl lg:px-10 xl:px-16 lg:pt-10 lg:pb-32">
        <div className="text-center mb-8 lg:mb-10">
          <h1
            className="text-[2.5rem] leading-[1.1] font-normal text-black tracking-tight lg:text-[3.25rem] mb-4"
            style={playfair}
          >
            Get in <span className="text-gray-400 italic font-light">Touch</span>
          </h1>
          <p className="text-gray-500 text-sm font-light leading-relaxed max-w-3xl mx-auto lg:text-base">
            Ready to transform your investment strategy? We'd love to hear from you.
          </p>
          <p className="text-gray-500 text-sm font-light mt-4 leading-relaxed max-w-3xl mx-auto">
            For career-related inquiries, please visit our{' '}
            <a
              href="/career"
              rel="noopener noreferrer"
              className="font-medium text-hushh-blue hover:underline underline-offset-2"
            >
              Jobs page
            </a>. 
            For all other inquiries, please submit the form below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 max-w-5xl mx-auto mt-6 lg:mt-10">
          <div className="rounded-3xl border border-gray-200/80 bg-gradient-to-b from-white to-ios-gray-bg p-6 md:p-8 shadow-sm">
            <h2 className="text-lg font-medium text-black mb-6 font-serif" style={playfair}>
              Send us a Message
            </h2>
            <form ref={form} onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">Full Name</label>
                <input
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">Company</label>
                <input
                  name="company"
                  placeholder="Enter your company name (optional)"
                  value={formData.company}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">Email Address</label>
                <input
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">Phone Number</label>
                <input
                  name="phone"
                  placeholder="Enter your phone number (optional)"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">Reason for Contact</label>
                <select
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select a reason</option>
                  {reasonOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">Message</label>
                <textarea
                  name="message"
                  placeholder="Tell us how we can help you..."
                  value={formData.message}
                  onChange={handleChange}
                  maxLength={maxMessageLength}
                  required
                  rows={4}
                  className={`${inputClass} min-h-[120px] py-3 resize-y`}
                />
                <p className="text-[11px] text-gray-500 font-light mt-2 text-right">
                  {maxMessageLength - formData.message.length} characters remaining
                </p>
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 font-medium mb-2">What is the sum of {num1} and {num2}?</label>
                <input
                  name="captcha"
                  placeholder="Enter the answer"
                  value={formData.captcha}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
                {captchaError && (
                  <p className="text-red-600 text-sm mt-1 font-light">{captchaError}</p>
                )}
              </div>
              <div className="pt-2">
                <HushhTechCta type="submit" variant={HushhTechCtaVariant.BLACK}>
                  Submit Message
                  <span className="material-symbols-outlined thin-icon text-lg">send</span>
                </HushhTechCta>
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-8">
            <div className="rounded-3xl border border-gray-200/80 bg-gradient-to-b from-white to-ios-gray-bg p-6 md:p-8 shadow-sm">
              <h2 className="text-lg font-medium text-black mb-6 font-serif" style={playfair}>
                Contact Information
              </h2>
              <div className="flex flex-col gap-6">
                <div className="flex gap-4 items-start">
                  <MapPin className="w-5 h-5 text-hushh-blue shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <p className="text-sm font-medium text-black">Address</p>
                    <p className="text-sm text-gray-600 font-light">1021 5th St W</p>
                    <p className="text-sm text-gray-600 font-light">Kirkland, WA 98033</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <Phone className="w-5 h-5 text-hushh-blue shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <p className="text-sm font-medium text-black">Phone</p>
                    <p className="text-sm text-gray-600 font-light">(888) 462-1726</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <Clock className="w-5 h-5 text-hushh-blue shrink-0 mt-0.5" aria-hidden />
                  <div>
                    <p className="text-sm font-medium text-black">Office Hours</p>
                    <p className="text-sm text-gray-600 font-light">Monday - Friday</p>
                    <p className="text-sm text-gray-600 font-light">9:00 AM - 6:00 PM PST</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-ios-dark text-white p-8 relative overflow-hidden border border-gray-800 shadow-xl">
              <div className="absolute top-0 right-0 w-40 h-40 bg-hushh-blue/15 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-xl font-medium mb-4 font-serif" style={playfair}>
                  Ready to Invest?
                </h3>
                <p className="text-sm text-white/80 font-light leading-relaxed mb-6">
                  Join forward-thinking investors who are already benefiting from our 
                  AI-driven approach to wealth creation.
                </p>
                <HushhTechCta
                  type="button"
                  variant={HushhTechCtaVariant.WHITE}
                  onClick={() => navigate('/about/leadership')}
                >
                  Learn About Our Strategy
                  <span className="material-symbols-outlined thin-icon text-lg">arrow_forward</span>
                </HushhTechCta>
              </div>
            </div>
          </div>
        </div>

        <ToastContainer />
      </main>
      <HushhTechFooter />
    </div>
  );
}
