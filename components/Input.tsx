import { ChangeEvent } from "react";

type InputProps = {
  name: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: string) => void;
  error?: string | null;
};

const Input = ({
  name,
  type,
  placeholder,
  onChange,
  value,
  error,
}: InputProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label
        className="text-xs font-semibold text-text-muted uppercase tracking-widest"
        htmlFor={name}
      >
        {name}
      </label>
      <input
        type={type}
        value={value}
        onChange={handleChange}
        id={name}
        placeholder={placeholder}
        className={`
          p-4 px-5 text-sm bg-bg-tertiary rounded-xl
          border transition-all duration-200 outline-none
          text-text-primary placeholder:text-text-disabled
          ${
            error
              ? "border-error focus:border-error focus:ring-2 focus:ring-error/20"
              : "border-border focus:border-accent focus:ring-2 focus:ring-accent/15"
          }
        `}
      />
      {error && (
        <p className="text-xs text-error font-mono mt-0.5">{error}</p>
      )}
    </div>
  );
};

export default Input;