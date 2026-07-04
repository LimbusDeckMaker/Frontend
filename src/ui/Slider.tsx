import RangeSlider from "react-range-slider-input";
import "react-range-slider-input/dist/style.css";

interface SliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

const Slider = ({ min, max, value, onChange }: SliderProps) => {
  return (
    <div className="md:flex md:gap-2">
      <div className="w-full flex gap-1 items-center lg:gap-2">
        <div className="text-xs lg:text-sm text-primary-200 w-4">
          {value[0]}
        </div>
        <RangeSlider
          id="mySlider"
          min={min}
          max={max}
          value={value}
          onInput={onChange}
        />
        <div className="text-xs lg:text-sm text-primary-200 w-3">
          {value[1]}
        </div>
      </div>
    </div>
  );
};

export default Slider;
