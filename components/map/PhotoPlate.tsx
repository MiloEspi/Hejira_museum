import Image from "next/image";
import type { Drawing } from "@/lib/map-stops";
import type { Photo } from "@/lib/photos";

/** A photo with its caption, author and licence, or one of our own drawings with its caption */
export default function PhotoPlate({ photo }: { photo: Photo | Drawing }) {
  if (!("credit" in photo)) {
    return (
      <figure className="map-photo map-photo--drawing">
        <Image src={photo.src} width={800} height={460} alt={photo.alt} sizes="(max-width: 900px) 92vw, 400px" />
        <figcaption>{photo.caption}</figcaption>
      </figure>
    );
  }
  return (
    <figure className="map-photo">
      <Image
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        sizes="(max-width: 900px) 92vw, 400px"
        style={{ objectPosition: photo.position }}
      />
      <figcaption>
        {photo.caption}{" "}
        <a href={photo.creditUrl} target="_blank" rel="noreferrer">{photo.credit}</a>
      </figcaption>
    </figure>
  );
}
