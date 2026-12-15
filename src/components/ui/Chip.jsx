function Chip({ children, active = false, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`chip ${active ? "chip-active" : ""} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export default Chip;
