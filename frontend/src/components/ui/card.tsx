import * as React from "react";

type D = React.HTMLAttributes<HTMLDivElement>;
export const Card = ({ className = "", ...p }: D) => <div className={`rounded-xl border shadow ${className}`} {...p} />;
export const CardHeader = ({ className = "", ...p }: D) => <div className={`flex flex-col space-y-1.5 p-4 ${className}`} {...p} />;
export const CardTitle = ({ className = "", ...p }: D) => <h3 className={`font-semibold leading-none ${className}`} {...p} />;
export const CardContent = ({ className = "", ...p }: D) => <div className={`p-4 pt-0 ${className}`} {...p} />;
