import { ChangeEvent } from "react";

type InputProps = {
  name: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: string) => void;
};

const Input = ({ name, type, placeholder, onChange, value }: InputProps) => {

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };



  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-xs text-text-secondary" htmlFor={name}>
        {name}
      </label>
      <input
        type={type}
        value={value}
        onChange={handleChange}
        id={name}
        placeholder={placeholder}
        className="p-4 px-6 text-sm bg-bg-tertiary/70 shadow-xs shadow-bg-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-secondary"
      />
    </div>
  );
};

export default Input;
