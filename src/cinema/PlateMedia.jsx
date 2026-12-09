import { useEffect, useRef } from 'react'

/**
 * The picture inside a cinematic chapter: a looping, muted video (with a
 * poster still) or a photograph. Videos only download when the chapter comes
 * near, and only play while it is on screen — so at most one plays at a time.
 */
export default function PlateMedia({ media, still = false, className = '' }) {
  const video = useRef(null)
  const hasVideo = !!media.video && !still

  useEffect(() => {
    const v = video.current
    if (!v) return
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && v.preload !== 'auto') {
          v.preload = 'auto'
          v.load()
        }
      },
      { rootMargin: '120% 0px' },
    )
    const visible = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {}) // autoplay can be refused (e.g. Low Power Mode): the poster stays
      else v.pause()
    })
    near.observe(v)
    visible.observe(v)
    return () => {
      near.disconnect()
      visible.disconnect()
    }
  }, [hasVideo])

  if (hasVideo) {
    return (
      <video
        ref={video}
        className={`h-full w-full object-cover ${className}`}
        poster={media.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        disablePictureInPicture
      >
        {media.webm && <source src={media.webm} type="video/webm" />}
        <source src={media.video} type="video/mp4" />
      </video>
    )
  }

  const src = media.image ?? media.poster
  return (
    <img
      src={src}
      srcSet={media.imageSmall ? `${media.imageSmall} 960w, ${src} 1672w` : undefined}
      sizes="100vw"
      alt={media.alt ?? ''}
      loading="lazy"
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  )
}
