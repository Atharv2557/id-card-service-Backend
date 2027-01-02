import type { ReactNode, ButtonHTMLAttributes } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    icon: ReactNode;
    tooltip: string;
    variant?: "view" | "edit" | "delete" | "download" | "refresh" | "primary" | "default";
}

const   IconButton = ({
    icon,
    tooltip,
    variant = "default",
    className = "",
    ...props
}: IconButtonProps) => {
    return (
        <button
            type="button"
            className={`icon-button icon-button-${variant} ${className}`}
            data-tooltip={tooltip}
            aria-label={tooltip}
            {...props}
        >
            {icon}
        </button>
    );
};

export default IconButton;