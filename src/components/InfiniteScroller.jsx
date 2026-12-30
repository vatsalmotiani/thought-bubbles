"use client";

const TapeScroller = ({ text }) => {
  const repeatedText = Array(10).fill(text).join("   •   ");

  return (
    <div className='relative w-full md:py-40 py-20 overflow-hidden'>
      {/* FRONT TAPE */}
      <div className='absolute top-1/2 left-1/2 w-full max-w-[100vw] -translate-x-1/2 -translate-y-1/2 -rotate-3'>
        <div className='absolute inset-0 bg-tb-blue' />
        {/* CSS animation, so it runs on the compositor and never stutters. */}
        <div className='tb-tape flex whitespace-nowrap py-8 relative'>
          <span className='px-12 text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white'>{repeatedText}</span>
          <span className='px-12 text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight text-white'>{repeatedText}</span>
        </div>
      </div>
    </div>
  );
};

export default TapeScroller;
