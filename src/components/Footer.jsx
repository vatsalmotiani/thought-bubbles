"use client";
import Image from "next/image";
import { ArrowUp } from "react-feather";
import { CONTACT, SITE_NAME } from "@/lib/site";

// Email and phone are the only ways to contact the agency, so they lead the footer.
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
    <footer className='relative bg-transparent font-space'>
      <div className='mx-auto max-w-6xl px-5 md:px-10 pt-12 pb-10 md:pt-20 md:pb-12'>
        <h2 className='text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-tb-black'>Let&apos;s talk.</h2>

        <address className='not-italic mt-10 md:mt-14 flex flex-col gap-8 sm:flex-row sm:flex-wrap sm:gap-x-20 pb-12 md:pb-20'>
          {contacts.map((item) => (
            <div
              key={item.href}
              className='min-w-0'
            >
              <p className='text-sm text-tb-body mb-2'>{item.label}</p>
              <a
                href={item.href}
                className='group cursor-effect-text relative inline-block max-w-full break-words text-lg sm:text-xl lg:text-2xl text-tb-black/90 hover:text-tb-black focus-visible:outline-none transition-colors'
              >
                {item.label === "Email" ? (
                  <>
                    {item.value.split("@")[0]}@<wbr />
                    {item.value.split("@")[1]}
                  </>
                ) : (
                  item.value
                )}
                <span
                  aria-hidden='true'
                  className='absolute left-0 -bottom-0.5 h-px w-full origin-left scale-x-0 bg-tb-blue transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none'
                />
              </a>
            </div>
          ))}
        </address>

        <div className='border-t border-tb-black/10 pt-6 md:pt-8 flex items-center justify-between gap-4'>
          <div className='flex items-center gap-4 min-w-0'>
            <Image
              src='/tb-logo.svg'
              width={917}
              height={439}
              className='h-auto w-[72px] sm:w-[88px] shrink-0'
              alt={SITE_NAME}
            />
            <p
              className='text-xs sm:text-sm text-tb-body'
              suppressHydrationWarning
            >
              © {year} {SITE_NAME}
            </p>
          </div>

          <button
            type='button'
            onClick={scrollToTop}
            aria-label='Back to top'
            className='group shrink-0 flex items-center gap-2 text-xs sm:text-sm text-tb-body hover:text-tb-black focus-visible:text-tb-black focus-visible:outline-none cursor-effect-text transition-colors'
          >
            <span className='hidden sm:inline'>Back to top</span>
            <span className='p-2.5 rounded-full border border-tb-black/10 group-hover:border-tb-black/40 transition-colors'>
              <ArrowUp size={14} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
