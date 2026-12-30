"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUp } from "react-feather";
import { CONTACT, SITE_NAME } from "@/lib/site";

// Email and phone are the only ways to contact the agency, so they are the footer's main content.
export default function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.dispatchEvent(new Event("stopCountdownAutoScroll"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const contacts = [
    ...CONTACT.emails.map((email) => ({ label: "Email", value: email, href: `mailto:${email}` })),
    ...CONTACT.phones.map((phone) => ({ label: "Phone", value: phone.display, href: `tel:${phone.tel}` })),
  ];

  return (
    <footer className='relative overflow-hidden bg-transparent font-space'>
      <div className='relative z-10 mx-auto max-w-7xl px-5 md:px-10 lg:px-16 py-12 md:py-16'>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
          className='flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-16'
        >
          <Image
            src='/tb-logo.svg'
            width={917}
            height={439}
            className='h-auto w-[150px] sm:w-[180px] lg:w-[220px] shrink-0'
            alt={SITE_NAME}
          />

          <address className='not-italic flex flex-col gap-6 md:gap-7 min-w-0'>
            {contacts.map((item) => (
              <div
                key={item.href}
                className='min-w-0'
              >
                <p className='text-sm text-tb-body mb-1'>{item.label}</p>
                <a
                  href={item.href}
                  className='cursor-effect-text inline-block max-w-full break-words text-xl sm:text-2xl lg:text-3xl font-medium text-tb-black hover:text-tb-blue focus-visible:text-tb-blue focus-visible:outline-none focus-visible:underline underline-offset-4 transition-colors duration-200 py-1'
                >
                  {item.label === "Email" ? (
                    <>
                      {item.value.split("@")[0]}@<wbr />
                      {item.value.split("@")[1]}
                    </>
                  ) : (
                    item.value
                  )}
                </a>
              </div>
            ))}
          </address>
        </motion.div>

        <div className='border-t border-dashed border-tb-body/20 pt-6 mt-12 md:mt-16 flex items-center justify-between gap-4'>
          <p
            className='text-xs sm:text-sm text-gray-500'
            suppressHydrationWarning
          >
            © {year} {SITE_NAME}. All rights reserved.
          </p>

          <button
            type='button'
            onClick={scrollToTop}
            aria-label='Back to top'
            className='shrink-0 p-3 rounded-full border bg-white/80 shadow-sm cursor-effect-text hover:shadow-md hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tb-blue transition'
          >
            <ArrowUp
              size={16}
              className='text-tb-black'
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
