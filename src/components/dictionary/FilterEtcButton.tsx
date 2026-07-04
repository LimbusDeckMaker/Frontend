import React from "react";
import { Button } from "@/ui/button/Button";

interface FilterEtcButtonProps {
  name: string;
  isSelected?: boolean;
  onClick?: () => void;
}

const FilterEtcButton = ({
  name,
  isSelected,
  onClick,
}: FilterEtcButtonProps) => {
  return (
    <Button
      size="mb-small"
      key={`button:${name}`}
      className={`bg-primary-450 px-1 py-1 hover:bg-primary-300 rounded ${
        isSelected ? "bg-primary-400 border border-primary-100" : ""
      }`}
      onClick={onClick}
    >
      <span className="text-xs text-white leading-tight">{name}</span>
    </Button>
  );
};

export default FilterEtcButton;
