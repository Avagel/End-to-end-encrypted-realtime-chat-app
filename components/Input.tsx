type InputProps = {
  name: string;
  type: string;
  placeholder: string;
};

const Input = ({ name, type, placeholder }: InputProps) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-xs text-text-secondary" htmlFor={name}>
        {name}
      </label>
      <input
        type={type}
        id={name}
        placeholder={placeholder}
        className="p-4 px-6 text-sm bg-bg-tertiary/70 shadow-xs shadow-bg-elevated rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-secondary"
      />
    </div>
  );
};

export default Input;
