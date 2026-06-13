export default function Button({
  label = 'Click me',
  onClick,
  disabled = false,
  variant = 'primary',
}) {
  return (
    <button
      type="button"
      className={`btn btn-${variant}`}
      data-cy="button"
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
