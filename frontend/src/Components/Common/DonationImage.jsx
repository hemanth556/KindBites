import { Utensils } from "lucide-react";
import ImageWithFallback from "./ImageWithFallback";

export default function DonationImage({ className = "", ...props }) {
  return (
    <ImageWithFallback
      {...props}
      className={"kb-food-image " + className}
      fallback={<Utensils size={21} />}
    />
  );
}
