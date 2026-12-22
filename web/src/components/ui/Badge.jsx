export default function Badge({ tone = '', children, ...props }) {
  return <span className={`status ${tone ? `status--${tone}` : ''}`} {...props}>{children}</span>;
}
