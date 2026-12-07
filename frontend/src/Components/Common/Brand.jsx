import { HandHeart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Brand({ onClick }) {
  return (
    <Link className="kb-brand" to="/" onClick={onClick}>
      <span className="kb-brand-mark" aria-hidden="true"><HandHeart size={23} strokeWidth={2.2} /></span>
      <span>KindBites<span className="kb-brand-dot" aria-hidden="true">.</span></span>
    </Link>
  );
}
