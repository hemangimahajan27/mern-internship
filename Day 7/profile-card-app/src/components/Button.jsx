
function Button({ label, variant = "primary", disabled = false }) {
    return (
        <button
            className={`custom-button ${variant}`}
            disabled={disabled}
        >
            {label}
        </button>
    );
}

export default Button;