import { Link } from "react-router-dom";
import unscreen from "@/assets/images/logos/logoParpadeo.gif";
import LogoH from "@/assets/images/logos/logoSid.png";

const Logo = ({ collapsed = false }) => {
  if (collapsed) {
    return (
      <Link to="#" className="flex items-center justify-center">
        <img src={LogoH} alt="Logo" className="h-7 w-7 object-contain" />
      </Link>
    );
  }

  return (
    <Link to="#" className="flex items-center gap-2">
      <img src={unscreen} alt="Logo" className="h-8 w-14 object-cover" />
    </Link>
  );
};

export default Logo;
