import Image from "next/image";
import type { Photo } from "@/lib/photos";

/** A photo with its caption, author and licence */
export default function PhotoPlate({ photo }: { photo: Photo }) {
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
