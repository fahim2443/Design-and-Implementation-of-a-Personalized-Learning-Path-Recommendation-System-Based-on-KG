import * as React from "react";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline";
  size?: "default" | "sm";
};

export function Button({ className = "", variant = "default", size = "default", ...props }: Props) {
  const v = variant === "outline" ? "border" : "bg-blue-600 text-white";
  return (
    <button
      className={`inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors ${v} ${size === "default" ? "h-9 px-4 rounded-md" : ""} ${className}`}
      {...props}
    />
  );
}
