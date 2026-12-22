export default function Select({ className = '', children, ...props }) {
  return <select className={`input input--sel ${className}`.trim()} {...props}>{children}</select>;
}
