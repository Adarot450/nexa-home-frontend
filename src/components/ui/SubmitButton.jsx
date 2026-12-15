// Full-width primary submit button.
export default function SubmitButton({ disabled, children }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-accent bg-accent px-5 text-[15px] font-semibold text-accent-ink hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45"
    >
      {children}
    </button>
  )
}
