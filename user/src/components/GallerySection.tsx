import { useWebsiteContent, WebsiteImage, websiteImageUrl } from '../website-content'


export function GallerySection() {
  const edit = useWebsiteContent("home")
  const photos = edit.data<string[][]>("gallery.photos")
  if (!edit.show("gallery")) return null

  return (
    <section className="gallery-section" id="gallery">
      <div className="container">
        <div className="section-header"><div><h2>{edit.text("gallery.gallery")}</h2><p>{edit.text("gallery.photos-from-our-conferences-workshops-and-meetings")}</p></div><a className="inline-link blue-link" href={edit.link("gallery.href-gallery")}>{edit.text("gallery.see-all-photos")}<img src="/assets/gallery-chevron.svg" alt="" /></a></div>
        <div className="gallery-mosaic">{photos.map(([src, alt], index) => <WebsiteImage className={`gallery-photo photo-${index + 1}`} src={websiteImageUrl(src)} alt={alt} key={src + index} />)}</div>
      </div>
    </section>
  )
}
