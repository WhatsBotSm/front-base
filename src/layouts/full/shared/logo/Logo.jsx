import { Link } from "react-router-dom";
import LogoH from "@/assets/images/logos/logo.png";
import { styled } from "@mui/material/styles";

const size = {
  height: 160,
  width: 200,
};

const LinkStyled = styled(Link)(() => ({
  height: `${size.height}px`,
  width: `${size.width}px`,
  overflow: "hidden",
  display: "block",
}));

const Logo = () => {
  return (
    <LinkStyled to="/">
      <img src={LogoH} height={size.height} width={size.width} />
    </LinkStyled>
  );
};

export default Logo;
