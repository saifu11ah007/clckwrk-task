// Three bouncing dots. Put it inside a button while it waits, or next to a short text.
export default function Loader({ large = false }) {
  return (
    <span className={large ? 'ot-loader ot-loader--lg' : 'ot-loader'} aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
    </span>
  )
}
