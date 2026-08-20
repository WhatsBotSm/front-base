import React, { useState, useRef, useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ImageCarousel() {
  const [images, setImages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const fileInputRef = useRef(null);
  const touchStartRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        handlePrev();
      } else if (event.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleFileChange = (event) => {
    const files = event.target.files;
    if (files) {
      const newImages = Array.from(files)
        .filter((file) => file.type.startsWith("image/"))
        .map((file) => URL.createObjectURL(file));
      setImages((prevImages) => [...prevImages, ...newImages]);
    }
  };

  const handleRemoveImage = (index) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar esta imagen?")) {
      URL.revokeObjectURL(images[index]); // Revoke the object URL to free memory
      setImages((prevImages) => {
        const newImages = prevImages.filter((_, i) => i !== index);
        if (newImages.length === 0) {
          setCurrentIndex(0);
        } else if (index <= currentIndex && currentIndex > 0) {
          setCurrentIndex((prev) => prev - 1);
        }
        return newImages;
      });
    }
  };

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex > 0 ? prevIndex - 1 : images.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex < images.length - 1 ? prevIndex + 1 : 0));
  };

  const handleTouchStart = (event) => {
    touchStartRef.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartRef.current !== null) {
      const touchEndX = event.changedTouches[0].clientX;
      const diff = touchStartRef.current - touchEndX;
      if (diff > 50) {
        handleNext();
      } else if (diff < -50) {
        handlePrev();
      }
      touchStartRef.current = null;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-primary-foreground p-6 rounded-lg shadow-md">
      <div className="mb-4">
        <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 mb-2">
          Imágenes
        </label>
        <div className="flex items-center">
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="bg-emerald-500 text-white hover:bg-emerald-600"
          >
            Seleccionar Imágenes
          </Button>
          <Input
            id="image-upload"
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            multiple
            className="hidden"
            aria-label="Seleccionar imágenes"
          />
          {images.length > 0 && (
            <span className="ml-3 text-sm text-gray-500">
              {images.length} imágenes seleccionadas
            </span>
          )}
        </div>
      </div>
      {images.length > 0 && (
        <div
          className="relative w-full h-64 bg-secondary rounded-md overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex items-center justify-center h-full">
            <div className="relative z-20 transition-opacity duration-300 ease-in-out">
              <img
                src={images[currentIndex]}
                alt={`Imagen ${currentIndex + 1}`}
                className="w-full h-64 object-contain"
                loading="lazy"
              />
              <Button
                onClick={() => handleRemoveImage(currentIndex)}
                className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md"
                aria-label="Eliminar imagen"
                variant="ghost"
                size="icon"
              >
                <X className="w-4 h-4 text-gray-500" />
              </Button>
            </div>
          </div>
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
            <span className="text-sm text-gray-500">
              {currentIndex + 1} de {images.length}
            </span>
          </div>
          <Button
            onClick={handlePrev}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-md"
            aria-label="Imagen anterior"
            variant="ghost"
            size="icon"
          >
            <ChevronLeft className="w-6 h-6 text-gray-500" />
          </Button>
          <Button
            onClick={handleNext}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-md"
            aria-label="Siguiente imagen"
            variant="ghost"
            size="icon"
          >
            <ChevronRight className="w-6 h-6 text-gray-500" />
          </Button>
        </div>
      )}
    </div>
  );
}
