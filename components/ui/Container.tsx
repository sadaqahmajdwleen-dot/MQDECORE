import type { ReactNode } from "react";

type ContainerSize = "default" | "wide";

type ContainerProps = {
  children: ReactNode;
  className?: string;
  /** `wide` is used by the Navbar, which spans slightly wider than page content. */
  size?: ContainerSize;
};

const sizes: Record<ContainerSize, string> = {
  default: "max-w-[1320px]",
  wide: "max-w-[1400px]",
};

export default function Container({
  children,
  className = "",
  size = "default",
}: ContainerProps) {
  return (
    <div className={`mx-auto w-full px-5 sm:px-8 ${sizes[size]} ${className}`}>
      {children}
    </div>
  );
}
