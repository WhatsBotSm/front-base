import React from "react";
import { Link } from "react-router-dom";
import { IconBasket, IconStar } from "@tabler/icons";
import img1 from "@/assets/images/products/s4.jpg";
import img2 from "@/assets/images/products/s5.jpg";
import img3 from "@/assets/images/products/s7.jpg";
import img4 from "@/assets/images/products/s11.jpg";
import BlankCard from "@/components/shared/BlankCard";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const ecoCard = [
  {
    title: "Boat Headphone",
    subheader: "Sep 14, 2023",
    photo: img1,
    salesPrice: 375,
    price: 285,
    rating: 4,
  },
  {
    title: "MacBook Air Pro",
    subheader: "Sep 14, 2023",
    photo: img2,
    salesPrice: 650,
    price: 900,
    rating: 5,
  },
  {
    title: "Red Valvet Dress",
    subheader: "Sep 14, 2023",
    photo: img3,
    salesPrice: 150,
    price: 200,
    rating: 3,
  },
  {
    title: "Cute Soft Teddybear",
    subheader: "Sep 14, 2023",
    photo: img4,
    salesPrice: 285,
    price: 345,
    rating: 2,
  },
];

const StarRating = ({ value, max = 5 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: max }).map((_, i) =>
      i < value ? (
        <IconStar key={i} size={13} fill="currentColor" className="text-yellow-400" />
      ) : (
        <IconStar key={i} size={13} className="text-muted-foreground/30" />
      ),
    )}
  </div>
);

const Blog = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
    {ecoCard.map((product, index) => (
      <BlankCard key={index} className="group">
        <Link to="/" className="block overflow-hidden rounded-t-xl">
          <img
            src={product.photo}
            alt={product.title}
            className="w-full h-44 object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              className="absolute bottom-[74px] right-3 h-8 w-8 rounded-full shadow-md"
            >
              <IconBasket size={15} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Agregar al carrito</TooltipContent>
        </Tooltip>

        <div className="p-3 pt-2">
          <p className="text-sm font-semibold text-foreground leading-tight">{product.title}</p>
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-bold text-foreground">${product.price}</span>
              <span className="text-xs text-muted-foreground line-through">
                ${product.salesPrice}
              </span>
            </div>
            <StarRating value={product.rating} />
          </div>
        </div>
      </BlankCard>
    ))}
  </div>
);

export default Blog;
