import { useSite, mediaUrl, SectionExtras } from "../website"

export function GallerySection() {
  const site = useSite()
  return (
    site.homeGallery.visible ? <><section className="gallery-section" id="gallery">
      <div className="container">
        <div className="section-header"><div><h2>{site.homeGallery.fields.heading}</h2><p>{site.homeGallery.fields.paragraph}</p></div><a className="inline-link blue-link" href={mediaUrl(site.homeGallery.fields.link) || undefined}>{site.homeGallery.fields.linkLabel}<img src="/assets/gallery-chevron.svg" alt="" /></a></div>
        <div className="gallery-mosaic">{site.homeGallery.fields.photos.filter(photo => photo.image).map(({ image: src, altText: alt }, index) => <img className={`gallery-photo photo-${index + 1}`} src={mediaUrl(src)} alt={alt} key={src} />)}</div>
      </div>
    </section><SectionExtras section={site.homeGallery} /></> : null
  )
}
