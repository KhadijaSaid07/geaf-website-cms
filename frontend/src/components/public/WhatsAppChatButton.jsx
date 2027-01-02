import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export default function WhatsAppChatButton() {
  const settings = useSiteSettings();
  const digits = (settings.whatsapp || '+255622303897').replace(/[^0-9]/g, '');
  const prefilledMessage = encodeURIComponent(
    'Hello Green Energy Access Foundation! I visited your official website and would like to learn more about your programs and connect with your team. Thank you!'
  );
  const href = `https://wa.me/${digits}?text=${prefilledMessage}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Green Energy Access Foundation on WhatsApp"
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.45, delay: 0.35 }}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-xl ring-4 ring-emerald-500/25 transition duration-200 hover:bg-emerald-700 sm:bottom-6 sm:right-6 sm:px-5"
    >
      <span className="relative flex h-5 w-5 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40" />
        <MessageCircle className="relative h-5 w-5" />
      </span>
      <span>Chat with us</span>
    </motion.a>
  );
}
