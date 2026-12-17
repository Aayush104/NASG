const photos = [
  ['/assets/gallery-networking.png', 'Members networking session, Kathmandu'], ['/assets/gallery-research.png', 'Research writing workshop, Biratnagar'],
  ['/assets/gallery-gandaki.png', 'Gandaki chapter meeting, Pokhara'], ['/assets/gallery-poster.png', 'Poster session'],
  ['/assets/gallery-award.png', 'Award ceremony, 11th National Conference'], ['/assets/gallery-panel.png', 'Panel discussion, 10th National Conference'],
]

export function GallerySection() {
  return (
    <section className="gallery-section" id="gallery">
      <div className="container">
        <div className="section-header"><div><h2>Gallery</h2><p>Photos from our conferences, workshops and meetings.</p></div><a className="inline-link blue-link" href="#gallery">See all photos<img src="/assets/gallery-chevron.svg" alt="" /></a></div>
        <div className="gallery-mosaic">{photos.map(([src, alt], index) => <img className={`gallery-photo photo-${index + 1}`} src={src} alt={alt} key={src} />)}</div>
      </div>
    </section>
  )
}
