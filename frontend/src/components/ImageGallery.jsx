import { useState } from "react";

export default function ImageGallery({ images, productName }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center rounded-lg bg-gray-100 text-gray-400">
        No image available
      </div>
    );
  }

  const activeImage = images[activeIndex];

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1}`}
              className={`h-20 w-16 shrink-0 overflow-hidden rounded border-2 ${
                index === activeIndex
                  ? "border-black"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img src={image.image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="aspect-[3/4] flex-1 overflow-hidden rounded-lg bg-gray-100">
        <img
          src={activeImage.image}
          alt={activeImage.alt_text || productName}
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}