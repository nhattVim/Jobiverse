import React from 'react'

const BannerText = ({ title, caption }) => {
  return (
    <section className="w-full pt-6 pb-2">
      <div className="container-responsive">
        <div className="rounded-3xl bg-gradient-blue-right px-6 py-8 sm:px-10 sm:py-11 text-white shadow-md">
          <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">{title}</h1>
          {caption && (
            <p className="mt-2.5 max-w-2xl text-sm sm:text-base text-blue-100 leading-relaxed">
              {caption}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default BannerText
