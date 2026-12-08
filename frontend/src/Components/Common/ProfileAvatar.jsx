import ImageWithFallback from "./ImageWithFallback";

export default function ProfileAvatar({ name, src, className = "" }) {
  return (
    <ImageWithFallback
      src={src}
      fallback={name?.trim().charAt(0).toUpperCase() || "U"}
      className={"kb-avatar " + className}
      loading="eager"
    />
  );
}
